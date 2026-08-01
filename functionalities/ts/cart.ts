import { showCustomAlert } from './alert.js';

export interface CartItem {
    name: string;
    price: number;
    grams: string;
    quantity: number;
}

let cart: CartItem[] = (JSON.parse(localStorage.getItem("cart") as string) || []) as CartItem[];
const cartChannel = new BroadcastChannel("cart_channel");

export function getCart(): CartItem[] {
    return cart;
}

export function clearCart(): void {
    cart = [];
    localStorage.setItem("cart", JSON.stringify(cart));
    cartChannel.postMessage(cart);
}

function getCartCount(): number {
    return cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

function updateNavCartCount(): void {
    const orderLinks = document.querySelectorAll<HTMLAnchorElement>('#topNav a[href*="Order.html"]');
    if (!orderLinks || orderLinks.length === 0) return;
    const count = getCartCount();
    orderLinks.forEach(link => {
        const isActive = link.classList.contains('active');
        link.textContent = `Order (${count})`;
        if (isActive) link.classList.add('active');
    });
}

function updateSendOrderButton(): void {
    const sendOrderBtn = document.getElementById("send-order") as HTMLButtonElement | null;
    if (sendOrderBtn) {
        sendOrderBtn.disabled = cart.length === 0;
    }
}

document.addEventListener("DOMContentLoaded", function (): void {
    updateNavCartCount();

    document.querySelectorAll<HTMLElement>(".quantity-controls").forEach((controls) => {
        const minusBtn = controls.querySelector<HTMLButtonElement>(".decrease");
        const plusBtn = controls.querySelector<HTMLButtonElement>(".increase");
        const quantitySpan = controls.querySelector<HTMLElement>(".quantity");

        if (minusBtn && plusBtn && quantitySpan) {
            minusBtn.addEventListener("click", () => {
                let currentQty = parseInt(quantitySpan.textContent as string);
                if (currentQty > 1) {
                    quantitySpan.textContent = String(currentQty - 1);
                }
            });

            plusBtn.addEventListener("click", () => {
                let currentQty = parseInt(quantitySpan.textContent as string);
                quantitySpan.textContent = String(currentQty + 1);
            });
        }
    });

    document.querySelectorAll<HTMLButtonElement>(".coffee-item .add-to-cart")?.forEach((button) => {
        button.addEventListener("click", () => {
            const coffeeItem = button.closest(".coffee-item") as HTMLElement;
            const name = (coffeeItem.querySelector("h3") as HTMLElement).innerText;
            const priceText = (coffeeItem.querySelector(".price") as HTMLElement).innerText;
            const price = parseFloat(priceText.replace(" RON", ""));
            const gramsElement = coffeeItem.querySelector(".coffee-grams") as HTMLElement | null;
            const grams = gramsElement ? gramsElement.innerText : "";
            const quantity = parseInt((coffeeItem.querySelector(".quantity") as HTMLElement).textContent as string);
            const existingItem = cart.find(item => item.name === name);

            if (existingItem) {
                existingItem.quantity += quantity;
                showCustomAlert(`${name} quantity increased to ${existingItem.quantity}`);
            } else {
                cart.push({ name, price, grams, quantity });
                showCustomAlert(`${name} (x${quantity}) was added to your cart.`);
            }

            localStorage.setItem("cart", JSON.stringify(cart));
            updateNavCartCount();
            cartChannel.postMessage(cart);
            (coffeeItem.querySelector(".quantity") as HTMLElement).textContent = "1";
        });
    });

    const cartItemsContainer = document.getElementById("cart-items");
    const totalElement = document.getElementById("total") as HTMLElement | null;

    if (cartItemsContainer) {
        function renderCart(): void {
            cartItemsContainer!.innerHTML = "";
            const sendOrderBtn = document.getElementById("send-order") as HTMLButtonElement | null;

            if (cart.length === 0) {
                cartItemsContainer!.innerHTML = `
                    <div style="text-align: center; padding: 4rem 0">
                        <div style="font-size: 4rem; margin-bottom: 1.5rem">🛒</div>
                        <p style="color: var(--text-secondary); font-size: 1.2rem; font-style: italic; margin-bottom: 2rem">Your cart is empty.</p>
                        <button class="add-to-cart" data-target="Menu.html" style="max-width: 250px; margin: 0 auto">Go to Menu</button>
                    </div>
                `;
                totalElement!.innerText = "";
                if (sendOrderBtn) {
                    sendOrderBtn.disabled = true;
                }
                return;
            }

            if (sendOrderBtn) {
                sendOrderBtn.disabled = false;
            }

            let total = 0;
            cart.forEach((item, index) => {
                const itemDiv = document.createElement("div");
                itemDiv.classList.add("cart-item");
                const itemTotal = item.price * item.quantity;
                total += itemTotal;

                itemDiv.innerHTML = `
                    <div class="cart-item-info">
                        <strong>${item.name}</strong> ${item.grams} - ${item.price} RON
                    </div>
                    <div class="cart-item-controls">
                        <button class="qty-btn decrease" data-index="${index}">−</button>
                        <span class="quantity-display">${item.quantity}</span>
                        <button class="qty-btn increase" data-index="${index}">+</button>
                        <span class="item-total">${itemTotal} RON</span>
                        <button class="remove-from-cart" data-index="${index}">✕</button>
                    </div>
                `;
                cartItemsContainer!.appendChild(itemDiv);
            });

            totalElement!.innerText = `Total: ${total} RON`;

            document.querySelectorAll<HTMLButtonElement>(".increase").forEach(button => {
                button.addEventListener("click", () => {
                    const idx = parseInt(button.dataset.index as string);
                    cart[idx].quantity += 1;
                    localStorage.setItem("cart", JSON.stringify(cart));
                    cartChannel.postMessage(cart);
                    renderCart();
                });
            });

            document.querySelectorAll<HTMLButtonElement>(".decrease").forEach(button => {
                button.addEventListener("click", () => {
                    const idx = parseInt(button.dataset.index as string);
                    if (cart[idx].quantity > 1) {
                        cart[idx].quantity -= 1;
                    } else {
                        const removed = cart[idx].name;
                        cart.splice(idx, 1);
                        showCustomAlert(`${removed} was removed from your cart.`);
                    }
                    localStorage.setItem("cart", JSON.stringify(cart));
                    cartChannel.postMessage(cart);
                    renderCart();
                });
            });

            document.querySelectorAll<HTMLButtonElement>(".remove-from-cart").forEach(button => {
                button.addEventListener("click", () => {
                    const idx = parseInt(button.dataset.index as string);
                    const removed = cart[idx].name;
                    cart.splice(idx, 1);
                    localStorage.setItem("cart", JSON.stringify(cart));
                    cartChannel.postMessage(cart);
                    renderCart();
                    showCustomAlert(`${removed} was removed from your cart.`);
                });
            });
        }

        renderCart();
        cartChannel.onmessage = (e: MessageEvent<CartItem[]>) => {
            cart = e.data;
            updateNavCartCount();
            renderCart();
        };
    }

    updateSendOrderButton();

    cartChannel.addEventListener('message', () => {
        updateSendOrderButton();
        updateNavCartCount();
    });
});
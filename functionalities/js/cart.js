// Cart state + all cart-related DOM behavior (Menu.html quantity controls / add-to-cart,
// Order.html cart rendering, and the "Order (n)" nav badge shown on every page).
//
// `getCart()` and `clearCart()` are exported so checkout.js can read/clear the cart
// without needing a raw mutable binding across the module boundary (ES module imports
// are read-only references, so the owning module — this one — has to do the mutation).

import { showCustomAlert } from './alert.js';

let cart = JSON.parse(localStorage.getItem("cart")) || [];
const cartChannel = new BroadcastChannel("cart_channel");

export function getCart() {
    return cart;
}

export function clearCart() {
    cart = [];
    localStorage.setItem("cart", JSON.stringify(cart));
    cartChannel.postMessage(cart);
}

function getCartCount() {
    return cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

function updateNavCartCount() {
    const orderLinks = document.querySelectorAll('#topNav a[href*="Order.html"]');
    if (!orderLinks || orderLinks.length === 0) return;
    const count = getCartCount();
    orderLinks.forEach(link => {
        const isActive = link.classList.contains('active');
        link.textContent = `Order (${count})`;
        if (isActive) link.classList.add('active');
    });
}

function updateSendOrderButton() {
    const sendOrderBtn = document.getElementById("send-order");
    if (sendOrderBtn) {
        sendOrderBtn.disabled = cart.length === 0;
    }
}

document.addEventListener("DOMContentLoaded", function () {
    updateNavCartCount();

    document.querySelectorAll(".quantity-controls").forEach((controls) => {
        const minusBtn = controls.querySelector(".decrease");
        const plusBtn = controls.querySelector(".increase");
        const quantitySpan = controls.querySelector(".quantity");

        if (minusBtn && plusBtn && quantitySpan) {
            minusBtn.addEventListener("click", () => {
                let currentQty = parseInt(quantitySpan.textContent);
                if (currentQty > 1) {
                    quantitySpan.textContent = currentQty - 1;
                }
            });

            plusBtn.addEventListener("click", () => {
                let currentQty = parseInt(quantitySpan.textContent);
                quantitySpan.textContent = currentQty + 1;
            });
        }
    });

    // Scoped to ".coffee-item .add-to-cart" rather than just ".add-to-cart" —
    // Order.html's "Place Order Now" button also has the .add-to-cart class
    // (for shared button styling), but it isn't inside a .coffee-item wrapper.
    // The old unscoped selector matched that button too, and calling
    // .closest(".coffee-item") on it returned null, crashing this handler.
    document.querySelectorAll(".coffee-item .add-to-cart")?.forEach((button) => {
        button.addEventListener("click", () => {
            const coffeeItem = button.closest(".coffee-item");
            const name = coffeeItem.querySelector("h3").innerText;
            const priceText = coffeeItem.querySelector(".price").innerText;
            const price = parseFloat(priceText.replace(" RON", ""));
            const gramsElement = coffeeItem.querySelector(".coffee-grams");
            const grams = gramsElement ? gramsElement.innerText : "";
            const quantity = parseInt(coffeeItem.querySelector(".quantity").textContent);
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
            coffeeItem.querySelector(".quantity").textContent = "1";
        });
    });

    const cartItemsContainer = document.getElementById("cart-items");
    const totalElement = document.getElementById("total");

    if (cartItemsContainer) {
        function renderCart() {
            cartItemsContainer.innerHTML = "";
            const sendOrderBtn = document.getElementById("send-order");

            if (cart.length === 0) {
                cartItemsContainer.innerHTML = `
                    <div style="text-align: center; padding: 4rem 0">
                        <div style="font-size: 4rem; margin-bottom: 1.5rem">🛒</div>
                        <p style="color: var(--text-secondary); font-size: 1.2rem; font-style: italic; margin-bottom: 2rem">Your cart is empty.</p>
                        <button class="add-to-cart" data-target="Menu.html" style="max-width: 250px; margin: 0 auto">Go to Menu</button>
                    </div>
                `;
                totalElement.innerText = "";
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
                cartItemsContainer.appendChild(itemDiv);
            });

            totalElement.innerText = `Total: ${total} RON`;

            document.querySelectorAll(".increase").forEach(button => {
                button.addEventListener("click", () => {
                    const idx = parseInt(button.dataset.index);
                    cart[idx].quantity += 1;
                    localStorage.setItem("cart", JSON.stringify(cart));
                    cartChannel.postMessage(cart);
                    renderCart();
                });
            });

            document.querySelectorAll(".decrease").forEach(button => {
                button.addEventListener("click", () => {
                    const idx = parseInt(button.dataset.index);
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

            document.querySelectorAll(".remove-from-cart").forEach(button => {
                button.addEventListener("click", () => {
                    const idx = parseInt(button.dataset.index);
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
        cartChannel.onmessage = (e) => {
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
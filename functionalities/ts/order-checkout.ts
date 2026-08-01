import { API_BASE_URL, base } from './config.js';
import { showCustomAlert } from './alert.js';
import { getCart, clearCart, type CartItem } from './cart.js';

const ordersChannel = new BroadcastChannel("orders_channel");

interface OrderItemPayload {
    name: string;
    grams: string;
    price: number;
    quantity: number;
    subtotal: number;
}

function buildOrderItems(cart: CartItem[]): { orderItems: OrderItemPayload[]; totalAmount: number } {
    let totalAmount = 0;
    const orderItems: OrderItemPayload[] = cart.map(item => {
        totalAmount += item.price * item.quantity;
        return {
            name: item.name,
            grams: item.grams,
            price: item.price,
            quantity: item.quantity,
            subtotal: item.price * item.quantity
        };
    });
    return { orderItems, totalAmount };
}

function processOrderWithUserData(userName: string, userPhone: string): void {
    const cart = getCart();
    const { orderItems, totalAmount } = buildOrderItems(cart);

    sessionStorage.setItem("current_user", JSON.stringify({
        name: userName,
        phone: userPhone
    }));

    showCustomAlert("Sending order...");

    fetch(API_BASE_URL + '/orders', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            customer_name: userName,
            phone: userPhone,
            order_data: orderItems,
            total_amount: totalAmount
        })
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Server response:', data);

            if (data.success) {
                const order = {
                    items: orderItems,
                    total: totalAmount,
                    time: new Date().toLocaleString(),
                    userData: {
                        name: userName,
                        phone: userPhone
                    },
                    php_order_id: data.order_id
                };

                const history = JSON.parse(localStorage.getItem("orders_history") as string) || [];
                history.push(order);
                localStorage.setItem("orders_history", JSON.stringify(history));
                ordersChannel.postMessage(history);

                clearCart();

                const userFormModal = document.getElementById("userFormModal");
                const userDataForm = document.getElementById("userDataForm") as HTMLFormElement | null;
                if (userFormModal) {
                    userFormModal.classList.remove("active");
                    userDataForm!.reset();
                }

                showCustomAlert(`Order sent successfully! Thank you, ${userName}!`);
                setTimeout(() => window.location.href = base + "pages/Orders_History.html", 1500);
            } else {
                showCustomAlert("Error: " + (data.error || "Unknown error"));
                console.error('Order error:', data);
            }
        })
        .catch(error => {
            console.error('Network error:', error);
            showCustomAlert("Network error. Check if the Laravel server is running (php artisan serve).");
        });
}

function processOrderWithoutUserData(): void {
    const cart = getCart();
    const now = new Date();
    const { orderItems, totalAmount } = buildOrderItems(cart);

    const order = {
        items: orderItems,
        total: totalAmount,
        time: now.toLocaleString()
    };

    const history = JSON.parse(localStorage.getItem("orders_history") as string) || [];
    history.push(order);
    localStorage.setItem("orders_history", JSON.stringify(history));

    ordersChannel.postMessage(history);

    clearCart();

    showCustomAlert("Order sent successfully!");
    setTimeout(() => window.location.href = base + "pages/Orders_History.html", 1200);
}

document.addEventListener("DOMContentLoaded", function (): void {
    const userFormModal = document.getElementById("userFormModal");
    const userDataForm = document.getElementById("userDataForm") as HTMLFormElement | null;
    const cancelFormBtn = document.getElementById("cancelForm");
    if (userFormModal) {
        userFormModal.classList.remove("active");
    }

    const sendOrderButton = document.getElementById("send-order");
    if (sendOrderButton) {
        sendOrderButton.addEventListener("click", () => {
            const cart = getCart();
            if (cart.length === 0) {
                showCustomAlert("Your cart is empty!");
                return;
            }

            if (userFormModal) {
                userFormModal.classList.add("active");
            } else {
                processOrderWithoutUserData();
            }
        });
    }

    if (cancelFormBtn) {
        cancelFormBtn.addEventListener("click", function (): void {
            if (userFormModal) userFormModal.classList.remove("active");
        });
    }

    if (userDataForm) {
        userDataForm.addEventListener("submit", function (e: SubmitEvent): void {
            e.preventDefault();

            const userName = (document.getElementById("userName") as HTMLInputElement).value.trim();
            const userPhone = (document.getElementById("userPhone") as HTMLInputElement).value.trim();
            const nameError = document.getElementById("nameError") as HTMLElement;
            const phoneError = document.getElementById("phoneError") as HTMLElement;
            const nameInput = document.getElementById("userName") as HTMLInputElement;
            const phoneInput = document.getElementById("userPhone") as HTMLInputElement;

            nameError.classList.remove("show");
            phoneError.classList.remove("show");
            nameInput.classList.remove("invalid");
            phoneInput.classList.remove("invalid");

            let isValid = true;

            const nameRegex = /^[a-zA-ZÀ-ÿ\u0100-\u017F\u0180-\u024F]+\s+[a-zA-ZÀ-ÿ\u0100-\u017F\u0180-\u024F]+.*$/;
            if (!nameRegex.test(userName) || userName.length < 3) {
                nameError.textContent = "Please enter your full name (first and last name)";
                nameError.classList.add("show");
                nameInput.classList.add("invalid");
                isValid = false;
            }

            const phoneRegex = /^0[2-9][0-9]{8}$/;
            const cleanPhone = userPhone.replace(/\s/g, '');
            if (!phoneRegex.test(cleanPhone)) {
                phoneError.classList.add("show");
                phoneInput.classList.add("invalid");
                isValid = false;
            }

            if (isValid) {
                processOrderWithUserData(userName, cleanPhone);
            }
        });
    }

    if (userFormModal) {
        userFormModal.addEventListener("click", function (e: MouseEvent): void {
            if (e.target === userFormModal) {
                userFormModal.classList.remove("active");
            }
        });
    }

    document.addEventListener('keydown', function (e: KeyboardEvent): void {
        if (e.key === 'Escape' && userFormModal && userFormModal.classList.contains('active')) {
            userFormModal.classList.remove('active');
            userDataForm!.reset();
        }
    });
});
// Fetches and renders the logged-in customer's past orders on Orders_History.html.

import { API_BASE_URL } from './config.js';

document.addEventListener("DOMContentLoaded", function () {
    const ordersList = document.getElementById("orders-list");
    if (ordersList) {
        async function loadOrdersFromDatabase() {
            try {
                const currentUser = JSON.parse(sessionStorage.getItem("current_user"));
                if (!currentUser) {
                    ordersList.innerHTML = '<p class="empty-history">No orders found. Place an order to see your history here!</p>';
                    return;
                }
                ordersList.innerHTML = `<p class="empty-history">Loading your orders, ${currentUser.name}...</p>`;
                const response = await fetch(API_BASE_URL + '/orders', {
                    headers: {
                        'X-Admin-Password': 'CoffeeTime+2025!'
                    }
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                console.log('Orders data:', data);

                if (data.success && data.orders && data.orders.length > 0) {
                    const userOrders = data.orders.filter(order =>
                        order.customer_name === currentUser.name &&
                        order.phone === currentUser.phone
                    );

                    if (userOrders.length > 0) {
                        ordersList.innerHTML = `
                            <div class="coffee-welcome">
                                <div style="font-size: 3rem; margin-bottom: 1rem;">☕</div>
                                <h2 class="welcome-greeting">Welcome back, ${currentUser.name}!</h2>
                                <p class="thank-you-message">Every cup tells a story. Thank you for letting us be a part of yours! ❤️</p>
                                <div style="display: inline-block; padding: 0.5rem 1.5rem; color: var(--accent); border-radius: 20px; font-weight: 600; font-size: 0.9rem; border: 1px solid var(--accent); margin-top: 0.5rem;">Your Order Journey</div>
                            </div>
                            <div id="orders-cards" style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 800px; margin: 0 auto;"></div>
                        `;

                        const cardsContainer = document.getElementById("orders-cards");
                        userOrders.slice().sort((a, b) => b.id - a.id).forEach((order) => {
                            // NOTE: Laravel's Order model casts `order_data` to an array
                            // automatically, so it arrives here already parsed — no
                            // JSON.parse() needed (the old raw-PHP API sent it as a
                            // JSON string, which is why the original code parsed it).
                            const items = Array.isArray(order.order_data) ? order.order_data : [];

                            const itemsHTML = items.map(item => `
                                <div style="display: flex; justify-content: space-between; font-size: 0.95rem; margin-bottom: 0.5rem;">
                                    <span>${item.name} <span style="color: var(--text-secondary); font-size: 0.8rem;">${item.grams}</span> × ${item.quantity}</span>
                                    <span style="font-weight: 600;">${item.subtotal} RON</span>
                                </div>
                            `).join("");

                            const card = document.createElement("div");
                            card.style.cssText = "background: white; padding: 2rem; border-radius: 24px; box-shadow: var(--shadow); border: 1px solid var(--border); display: flex; flex-direction: column; gap: 1rem;";
                            card.innerHTML = `
                                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                                    <div>
                                        <h3 style="font-family: 'Playfair Display', serif; font-size: 1.3rem; color: var(--primary);">Order #${order.id}</h3>
                                        <p style="font-size: 0.85rem; color: var(--text-secondary);">${order.order_date}</p>
                                    </div>
                                    <span style="padding: 0.4rem 0.8rem; background: #dcfce7; color: #166534; border-radius: 12px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">Completed</span>
                                </div>
                                <div style="border-top: 1px dashed var(--border); border-bottom: 1px dashed var(--border); padding: 1rem 0;">
                                    ${itemsHTML}
                                </div>
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <span style="font-weight: 600; color: var(--text-secondary);">Total Paid</span>
                                    <span style="font-size: 1.2rem; font-weight: 700; color: var(--primary);">${order.total_amount} RON</span>
                                </div>
                            `;
                            cardsContainer.appendChild(card);
                        });
                    } else {
                        ordersList.innerHTML = `
                            <p class="empty-history">No orders found for ${currentUser.name}.</p>
                            <p style="margin-top: 10px; color: #666;">Start ordering to see your history here!</p>
                        `;
                    }
                } else {
                    ordersList.innerHTML = `<p class="empty-history">No orders found for ${currentUser.name}.</p>`;
                }
            } catch (error) {
                console.error('Error loading orders:', error);
                ordersList.innerHTML = `<p class="empty-history">Error loading orders: ${error.message}<br>Check if the Laravel server is running (php artisan serve) and /api/orders is reachable.</p>`;
            }
        }

        loadOrdersFromDatabase();
        setInterval(loadOrdersFromDatabase, 30000);
    }
});
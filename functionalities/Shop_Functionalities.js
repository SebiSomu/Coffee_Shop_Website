document.addEventListener("DOMContentLoaded", async function () {
    const API_BASE_URL = "http://127.0.0.1:8000/api";
    // Check for local file protocol (CORS issues)
    if (window.location.protocol === 'file:') {
        const corsWarning = document.createElement('div');
        corsWarning.style.cssText = 'position:fixed; top:0; left:0; width:100%; background:#ff4444; color:white; text-align:center; padding:10px; z-index:9999; font-weight:bold; font-family:sans-serif;';
        corsWarning.innerHTML = 'CORS Error: Please open this site via http://localhost/ (XAMPP) instead of opening the file directly.';
        document.body.prepend(corsWarning);
    }

    const isRoot = window.location.pathname.endsWith("index.html") || window.location.pathname.endsWith("/") || !window.location.pathname.includes(".html");
    const base = isRoot ? "" : "../";

    const footerPlaceholder = document.getElementById("footer-placeholder");
    if (footerPlaceholder) {
        try {
            const response = await fetch(base + "pages/Footer.html");
            if (response.ok) {
                footerPlaceholder.innerHTML = await response.text();
            } else {
                console.error("Footer file not found");
            }
        } catch (err) {
            console.error("Error during footer loading:", err);
        }
    }

    function showCustomAlert(message) {
        const alertBox = document.createElement("div");
        alertBox.classList.add("custom-alert");
        alertBox.textContent = message;
        document.body.appendChild(alertBox);
        setTimeout(() => alertBox.classList.add("show"), 10);
        setTimeout(() => {
            alertBox.classList.remove("show");
            setTimeout(() => alertBox.remove(), 400);
        }, 3000);
    }

    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const cartChannel = new BroadcastChannel("cart_channel");
    const ordersChannel = new BroadcastChannel("orders_channel");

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
    updateNavCartCount();

    // Navigation Mobile Toggle
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.querySelector('#topNav ul');
    const openIcon = document.getElementById('open-icon');
    const closeIcon = document.getElementById('close-icon');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('mobile-open');
            openIcon.style.display = isOpen ? 'none' : 'block';
            closeIcon.style.display = isOpen ? 'block' : 'none';
        });

        // Close menu on link click
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('mobile-open');
                openIcon.style.display = 'block';
                closeIcon.style.display = 'none';
            });
        });
    }

    document.querySelectorAll("button[data-target]").forEach(button => {
        button.addEventListener("click", () => {
            window.location.href = button.dataset.target;
        });
    });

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

    const userFormModal = document.getElementById("userFormModal");
    const userDataForm = document.getElementById("userDataForm");
    const cancelFormBtn = document.getElementById("cancelForm");
    if (userFormModal) {
        userFormModal.classList.remove("active");
    }

    function updateSendOrderButton() {
        const sendOrderBtn = document.getElementById("send-order");
        if (sendOrderBtn) {
            sendOrderBtn.disabled = cart.length === 0;
        }
    }
    updateSendOrderButton();

    cartChannel.addEventListener('message', () => {
        updateSendOrderButton();
        updateNavCartCount();
    });

    const sendOrderButton = document.getElementById("send-order");
    if (sendOrderButton) {
        sendOrderButton.addEventListener("click", () => {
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
        cancelFormBtn.addEventListener("click", function () {
            if (userFormModal) userFormModal.classList.remove("active");
        });
    }

    if (userDataForm) {
        userDataForm.addEventListener("submit", function (e) {
            e.preventDefault();

            const userName = document.getElementById("userName").value.trim();
            const userPhone = document.getElementById("userPhone").value.trim();
            const nameError = document.getElementById("nameError");
            const phoneError = document.getElementById("phoneError");
            const nameInput = document.getElementById("userName");
            const phoneInput = document.getElementById("userPhone");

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
        userFormModal.addEventListener("click", function (e) {
            if (e.target === userFormModal) {
                userFormModal.classList.remove("active");
            }
        });
    }

    function processOrderWithUserData(userName, userPhone) {
        let totalAmount = 0;
        const orderItems = cart.map(item => {
            totalAmount += item.price * item.quantity;
            return {
                name: item.name,
                grams: item.grams,
                price: item.price,
                quantity: item.quantity,
                subtotal: item.price * item.quantity
            };
        });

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

                    const history = JSON.parse(localStorage.getItem("orders_history")) || [];
                    history.push(order);
                    localStorage.setItem("orders_history", JSON.stringify(history));
                    ordersChannel.postMessage(history);

                    cart = [];
                    localStorage.setItem("cart", JSON.stringify(cart));
                    cartChannel.postMessage(cart);

                    if (userFormModal) {
                        userFormModal.classList.remove("active");
                        userDataForm.reset();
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

    function processOrderWithoutUserData() {
        const now = new Date();

        let totalAmount = 0;
        const orderItems = cart.map(item => {
            totalAmount += item.price * item.quantity;
            return {
                name: item.name,
                grams: item.grams,
                price: item.price,
                quantity: item.quantity,
                subtotal: item.price * item.quantity
            };
        });

        const order = {
            items: orderItems,
            total: totalAmount,
            time: now.toLocaleString()
        };

        const history = JSON.parse(localStorage.getItem("orders_history")) || [];
        history.push(order);
        localStorage.setItem("orders_history", JSON.stringify(history));

        ordersChannel.postMessage(history);

        cart = [];
        localStorage.setItem("cart", JSON.stringify(cart));
        cartChannel.postMessage(cart);

        showCustomAlert("Order sent successfully!");
        setTimeout(() => window.location.href = base + "pages/Orders_History.html", 1200);
    }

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

    const specialMessage = document.getElementById("goodVibes");
    if (specialMessage) {
        const initialText = specialMessage.textContent;
        specialMessage.addEventListener("mousedown", () => {
            specialMessage.classList.add("active");
            specialMessage.textContent = "Take a moment to slow down.\n" +
                "    Feel the aroma, hear the quiet hum of the café, and let the world pause for a sip.\n" +
                "    Because at Coffee Time, every cup is a reminder that the little things make life beautiful. ☕✨";
        });
        specialMessage.addEventListener("mouseup", () => {
            specialMessage.classList.remove("active");
            specialMessage.textContent = initialText;
        });
        specialMessage.addEventListener("mouseleave", () => {
            specialMessage.classList.remove("active");
            specialMessage.textContent = initialText;
        });
        specialMessage.addEventListener("touchstart", () => {
            specialMessage.classList.add("active");
            specialMessage.textContent = "Take a moment to slow down.\n" +
                "    Feel the aroma, hear the quiet hum of the café, and let the world pause for a sip.\n" +
                "    Because at Coffee Time, every cup is a reminder that the little things make life beautiful. ☕✨";
        }, { passive: true });
        specialMessage.addEventListener("touchend", () => {
            specialMessage.classList.remove("active");
            specialMessage.textContent = initialText;
        });
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    specialMessage.classList.add("animate");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 1,
        });
        observer.observe(specialMessage);
    }

    const storyElements = document.querySelectorAll("#story h3, .story-text");
    if (storyElements.length > 0) {
        const observer2 = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("animate");
                    observer2.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });
        storyElements.forEach(el => observer2.observe(el));
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && userFormModal && userFormModal.classList.contains('active')) {
            userFormModal.classList.remove('active');
            userDataForm.reset();
        }
    });

    const starRating = document.getElementById('starRating');
    const ratingText = document.getElementById('ratingText');
    const reviewForm = document.getElementById('reviewForm');
    const submitReviewBtn = document.getElementById('submitReview');
    let selectedRating = 0;

    if (submitReviewBtn) {
        submitReviewBtn.disabled = true;
    }

    if (starRating) {
        const stars = starRating.querySelectorAll('.star');

        stars.forEach((star, index) => {
            star.addEventListener('mouseenter', () => {
                stars.forEach((s, i) => {
                    if (i <= index) {
                        s.classList.add('hover');
                    } else {
                        s.classList.remove('hover');
                    }
                });
            });

            star.addEventListener('mouseleave', () => {
                stars.forEach(s => s.classList.remove('hover'));
            });

            star.addEventListener('click', () => {
                selectedRating = parseInt(star.dataset.rating);

                stars.forEach((s, i) => {
                    if (i < selectedRating) {
                        s.classList.add('selected');
                    } else {
                        s.classList.remove('selected');
                    }
                });

                const ratingMessages = {
                    1: "😞 We're very sorry to hear that!",
                    2: "😕 Ok, we can do better",
                    3: "😊 Thank you for your feedback",
                    4: "😄 Great! We're glad you enjoyed",
                    5: "🤩 Awesome! Thank you so much!"
                };
                ratingText.textContent = ratingMessages[selectedRating];
                if (submitReviewBtn && selectedRating > 0) {
                    submitReviewBtn.disabled = false;
                }
            });
        });
    }

    if (reviewForm) {
        reviewForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            if (selectedRating === 0) {
                showCustomAlert("Please select a rating first!");
                return;
            }

            const reviewName = document.getElementById('reviewName').value.trim();
            const reviewTextValue = document.getElementById('reviewText').value.trim();

            const ratingData = {
                rating: selectedRating,
                customer_name: reviewName || 'Anonymous',
                review_text: reviewTextValue
            };

            showCustomAlert("Submitting your rating...");

            try {
                const response = await fetch(API_BASE_URL + '/ratings', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(ratingData)
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                console.log('Rating response:', data);

                if (data.success) {
                    showCustomAlert("Thank you for your feedback! ⭐");
                    reviewForm.reset();
                    selectedRating = 0;
                    if (submitReviewBtn) {
                        submitReviewBtn.disabled = true;
                    }

                    const stars = starRating.querySelectorAll('.star');
                    stars.forEach(s => s.classList.remove('selected'));
                    ratingText.textContent = "Click to rate";

                    setTimeout(() => {
                        window.location.href = base + "index.html";
                    }, 1500);

                } else {
                    showCustomAlert("Error: " + (data.error || "Unknown error"));
                    console.error('Rating error:', data);
                }
            } catch (error) {
                console.error('Network error:', error);
                showCustomAlert("Network error. Check if the Laravel server is running (php artisan serve).");
            }
        });
    }

    const recentRatingsContainer = document.getElementById('recentRatings');
    if (recentRatingsContainer) {
        async function loadRatingsFromDatabase() {
            try {
                const response = await fetch(API_BASE_URL + '/ratings');
                if (!response.ok) throw new Error("Server error");

                const data = await response.json();

                if (data.success && data.ratings && data.ratings.length > 0) {
                    // Filter for 4+ stars and take latest 5
                    const premiumRatings = data.ratings
                        .filter(r => parseInt(r.rating) >= 4)
                        .slice(0, 5);

                    if (premiumRatings.length > 0) {
                        recentRatingsContainer.innerHTML = '';
                        premiumRatings.forEach(rating => {
                            const card = document.createElement('div');
                            card.classList.add('review-card');

                            let stars = '⭐'.repeat(rating.rating);

                            card.innerHTML = `
                                <span class="stars">${stars}</span>
                                <span class="name">${rating.customer_name}</span>
                                <p class="text">"${rating.review_text || 'No comment provided.'}"</p>
                            `;
                            recentRatingsContainer.appendChild(card);
                        });
                    } else {
                        recentRatingsContainer.innerHTML = '<p style="padding-left: 5%;">No 4+ star reviews yet. Be the first!</p>';
                    }
                } else {
                    recentRatingsContainer.innerHTML = '<p style="padding-left: 5%;">No reviews yet.</p>';
                }
            } catch (error) {
                console.error('Error loading ratings:', error);
                recentRatingsContainer.innerHTML = '<p style="padding-left: 5%;">Could not load reviews.</p>';
            }
        }

        loadRatingsFromDatabase();
        setInterval(loadRatingsFromDatabase, 30000);
    }
});
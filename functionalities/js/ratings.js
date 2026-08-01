import { API_BASE_URL, base } from './config.js';
import { showCustomAlert } from './alert.js';
document.addEventListener("DOMContentLoaded", function () {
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
                    }
                    else {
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
                    }
                    else {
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
                }
                else {
                    showCustomAlert("Error: " + (data.error || "Unknown error"));
                    console.error('Rating error:', data);
                }
            }
            catch (error) {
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
                if (!response.ok)
                    throw new Error("Server error");
                const data = await response.json();
                if (data.success && data.ratings && data.ratings.length > 0) {
                    // Filter for 4+ stars and take latest 5
                    const premiumRatings = data.ratings
                        .filter(r => parseInt(String(r.rating)) >= 4)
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
                    }
                    else {
                        recentRatingsContainer.innerHTML = '<p style="padding-left: 5%;">No 4+ star reviews yet. Be the first!</p>';
                    }
                }
                else {
                    recentRatingsContainer.innerHTML = '<p style="padding-left: 5%;">No reviews yet.</p>';
                }
            }
            catch (error) {
                console.error('Error loading ratings:', error);
                recentRatingsContainer.innerHTML = '<p style="padding-left: 5%;">Could not load reviews.</p>';
            }
        }
        loadRatingsFromDatabase();
        setInterval(loadRatingsFromDatabase, 30000);
    }
});
//# sourceMappingURL=ratings.js.map
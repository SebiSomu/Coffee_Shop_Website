"use strict";
document.addEventListener("DOMContentLoaded", function () {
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
});
//# sourceMappingURL=animations.js.map
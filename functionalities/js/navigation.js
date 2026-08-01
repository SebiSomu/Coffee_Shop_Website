"use strict";
document.addEventListener("DOMContentLoaded", function () {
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
});
//# sourceMappingURL=navigation.js.map
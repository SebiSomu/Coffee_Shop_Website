import { base } from './config.js';
document.addEventListener("DOMContentLoaded", async function () {
    const footerPlaceholder = document.getElementById("footer-placeholder");
    if (footerPlaceholder) {
        try {
            const response = await fetch(base + "pages/Footer.html");
            if (response.ok) {
                footerPlaceholder.innerHTML = await response.text();
            }
            else {
                console.error("Footer file not found");
            }
        }
        catch (err) {
            console.error("Error during footer loading:", err);
        }
    }
});
//# sourceMappingURL=footer.js.map
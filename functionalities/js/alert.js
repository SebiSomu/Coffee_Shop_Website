// Small reusable "toast" style alert used across all pages.
export function showCustomAlert(message) {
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
//# sourceMappingURL=alert.js.map
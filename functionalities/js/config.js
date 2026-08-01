// Shared configuration used across all Coffee Time frontend modules.
export const API_BASE_URL = "http://127.0.0.1:8000/api";
const isRoot = window.location.pathname.endsWith("index.html")
    || window.location.pathname.endsWith("/")
    || !window.location.pathname.includes(".html");
export const base = isRoot ? "" : "../";
//# sourceMappingURL=config.js.map
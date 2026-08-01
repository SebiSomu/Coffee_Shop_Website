// Shared configuration used across all Coffee Time frontend modules.

export const API_BASE_URL: string = "http://127.0.0.1:8000/api";

const isRoot: boolean = window.location.pathname.endsWith("index.html")
    || window.location.pathname.endsWith("/")
    || !window.location.pathname.includes(".html");

export const base: string = isRoot ? "" : "../";
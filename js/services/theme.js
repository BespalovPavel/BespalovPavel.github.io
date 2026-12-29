import { STORAGE_KEYS } from "../config.js";

function getInitialTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.theme);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

export function initTheme() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  const sunIcon = document.getElementById("theme-icon-sun");
  const moonIcon = document.getElementById("theme-icon-moon");

  const apply = (theme) => {
    root.setAttribute("data-theme", theme);
    if (sunIcon) sunIcon.hidden = theme !== "dark";
    if (moonIcon) moonIcon.hidden = theme !== "light";
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  };

  apply(getInitialTheme());

  toggleBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(next);
  });
}

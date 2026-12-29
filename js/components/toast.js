export function createToast() {
  const el = document.getElementById("toast");
  let timerId = null;

  return function showToast(message, duration = 2200) {
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(timerId);
    timerId = window.setTimeout(() => el.classList.remove("show"), duration);
  };
}

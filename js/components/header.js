import { ICONS } from "../config.js";
import { copyToClipboard, escapeHtml, safeUrl } from "../utils/dom.js";

export function renderProfileChrome(profile, showToast) {
  const name = profile.name ?? "";
  const contacts = profile.contacts ?? {};

  document.title = `${name} — ${profile.role ?? "Portfolio"}`;
  document.getElementById("brand-initials").textContent =
    profile.initials ?? "PB";
  document.getElementById("brand-name").textContent = name;
  document.getElementById("hero-name").textContent = name;
  document.getElementById("hero-role").textContent = profile.role ?? "";
  document.getElementById("hero-lead").textContent = profile.lead ?? "";

  if (profile.status) {
    document.getElementById("hero-status-text").textContent = profile.status;
    document.getElementById("hero-status").hidden = false;
  }

  const tgUrl = safeUrl(contacts.telegramUrl);
  const ghUrl = safeUrl(contacts.github);
  const mailUrl = contacts.email ? safeUrl(`mailto:${contacts.email}`) : "";

  const heroActions = [];
  if (tgUrl) {
    heroActions.push(
      `<a class="btn btn-primary" href="${tgUrl}" target="_blank" rel="noopener">${ICONS.send} Написать в Telegram</a>`,
    );
  }
  if (ghUrl) {
    heroActions.push(
      `<a class="btn" href="${ghUrl}" target="_blank" rel="noopener">${ICONS.github} GitHub</a>`,
    );
  }
  for (const cv of profile.resumes ?? []) {
    const cvUrl = safeUrl(cv.url);
    if (!cvUrl) continue;
    heroActions.push(
      `<a class="btn" href="${cvUrl}" target="_blank" rel="noopener">${ICONS.file} ${escapeHtml(cv.label)}</a>`,
    );
  }
  document.getElementById("hero-actions").innerHTML = heroActions.join("");

  const metaItems = [];
  if (profile.location) {
    metaItems.push(
      `<span class="hero-meta-item">📍 ${escapeHtml(profile.location)}</span>`,
    );
  }
  if (contacts.telegramHandle) {
    const tg = escapeHtml(contacts.telegramHandle);
    metaItems.push(
      `<span class="hero-meta-item">Telegram: <button class="copy-trigger" type="button" data-copy="${tg}">${tg}</button></span>`,
    );
  }
  if (contacts.email) {
    const email = escapeHtml(contacts.email);
    metaItems.push(
      `<span class="hero-meta-item">Почта: <button class="copy-trigger" type="button" data-copy="${email}">${email}</button></span>`,
    );
  }
  const metaEl = document.getElementById("hero-meta");
  metaEl.innerHTML = metaItems.join("");

  metaEl.addEventListener("click", async (event) => {
    const btn = event.target.closest("[data-copy]");
    if (!btn) return;
    const value = btn.getAttribute("data-copy");
    const ok = await copyToClipboard(value);
    showToast(ok ? `Скопировано: ${value}` : value);
  });

  const footerActions = [];
  if (tgUrl) {
    footerActions.push(
      `<a class="btn btn-primary" href="${tgUrl}" target="_blank" rel="noopener">${ICONS.send} ${escapeHtml(contacts.telegramHandle || "Telegram")}</a>`,
    );
  }
  if (mailUrl) {
    footerActions.push(
      `<a class="btn" href="${mailUrl}">Написать на почту</a>`,
    );
  }
  document.getElementById("footer-actions").innerHTML = footerActions.join("");
  document.getElementById("footer-copy").textContent =
    `© ${new Date().getFullYear()} ${name}`;

  const footerGh = document.getElementById("footer-github");
  if (ghUrl) {
    footerGh.href = ghUrl;
  } else {
    footerGh.hidden = true;
  }
}

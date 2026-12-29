import { BADGE_CLASSES, ICONS } from "../config.js";
import { escapeHtml, getBadgeClass, safeUrl } from "../utils/dom.js";

export function createModal() {
  const backdrop = document.getElementById("modal-backdrop");
  const content = document.getElementById("modal-content");
  const closeBtn = document.getElementById("modal-close");
  let lastFocused = null;

  function close() {
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
    lastFocused = null;
  }

  function open(project) {
    if (!project) return;
    lastFocused = document.activeElement;

    const badges = (project.badges ?? [])
      .map(
        (b) =>
          `<span class="${getBadgeClass(b.type, BADGE_CLASSES)}">${escapeHtml(b.text)}</span>`,
      )
      .join("");

    const imgUrl = safeUrl(project.image);
    const ghUrl = safeUrl(project.links?.github);
    const demoUrl = safeUrl(project.links?.demo);

    const actions = [];
    if (ghUrl) {
      actions.push(
        `<a class="btn btn-primary" href="${ghUrl}" target="_blank" rel="noopener">${ICONS.github} Открыть код на GitHub</a>`,
      );
    }
    if (demoUrl) {
      actions.push(
        `<a class="btn" href="${demoUrl}" target="_blank" rel="noopener">${ICONS.play} Смотреть демо</a>`,
      );
    }
    if (project.nda) {
      actions.push(
        `<span class="badge badge-amber modal-nda-badge">Код под NDA · детали расскажу на интервью</span>`,
      );
    }

    const metricsHtml = project.metrics?.length
      ? `
      <div class="metrics-row">
        ${project.metrics
          .map(
            (m) => `
          <div class="metric-pill">
            <span class="metric-value">${escapeHtml(m.value)}</span>
            <span class="metric-label">${escapeHtml(m.label)}</span>
          </div>
        `,
          )
          .join("")}
      </div>
    `
      : "";

    const detailsHtml = (project.details ?? [])
      .map(
        (item) => `
      <li><strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.text)}</li>
    `,
      )
      .join("");

    content.innerHTML = `
      <div class="badges" style="margin-bottom:6px;">
        ${badges}
        <span class="badge">${escapeHtml(project.period)}</span>
      </div>
      <h3 id="modal-title">${escapeHtml(project.title)}</h3>
      <p class="modal-summary">${escapeHtml(project.subtitle)}</p>

      ${imgUrl ? `<img src="${imgUrl}" alt="Скриншот проекта ${escapeHtml(project.title)}" class="modal-image" loading="lazy" />` : ""}
      ${metricsHtml}

      <div class="modal-section">
        <h4>Что сделано и архитектура</h4>
        <ul class="modal-list">${detailsHtml}</ul>
      </div>

      ${
        project.result
          ? `
        <div class="modal-section">
          <h4>Итоговый результат</h4>
          <div class="card-result" style="margin-bottom:0;">${escapeHtml(project.result)}</div>
        </div>
      `
          : ""
      }

      <div class="modal-section">
        <h4>Стек</h4>
        <div class="tags" style="margin-bottom:0;">
          ${(project.tags ?? []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
        </div>
      </div>

      ${actions.length ? `<div class="modal-actions">${actions.join("")}</div>` : ""}
    `;

    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && backdrop.classList.contains("open")) {
      close();
    }
  });

  return { open, close };
}

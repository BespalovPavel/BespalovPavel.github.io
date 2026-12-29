import { BADGE_CLASSES, ICONS } from "../config.js";
import { escapeHtml, getBadgeClass, safeUrl } from "../utils/dom.js";

function readInitialCategory(categories) {
  const param = new URLSearchParams(window.location.search).get("category");
  const exists = categories.some((c) => c.id === param);
  return exists ? param : (categories[0]?.id ?? "all");
}

function syncCategoryUrl(categoryId) {
  const url = new URL(window.location.href);
  if (categoryId === "all") {
    url.searchParams.delete("category");
  } else {
    url.searchParams.set("category", categoryId);
  }
  window.history.replaceState({}, "", url);
}

export function initProjects({ categories, projects }, onSelectProject) {
  const filtersEl = document.getElementById("filters");
  const gridEl = document.getElementById("projects-grid");
  const projectsById = new Map(projects.map((p) => [p.id, p]));

  let activeCategory = readInitialCategory(categories);

  const countFor = (catId) =>
    catId === "all"
      ? projects.length
      : projects.filter((p) => (p.categories ?? []).includes(catId)).length;

  function renderFilters() {
    filtersEl.innerHTML = categories
      .map((cat) => {
        const isActive = cat.id === activeCategory;
        return `
        <button
          class="filter-btn ${isActive ? "active" : ""}"
          type="button"
          data-cat="${escapeHtml(cat.id)}"
          role="tab"
          aria-selected="${isActive}"
        >
          <span>${escapeHtml(cat.label)}</span>
          <span class="filter-count">${countFor(cat.id)}</span>
        </button>
      `;
      })
      .join("");
  }

  function renderGrid() {
    const visible =
      activeCategory === "all"
        ? projects
        : projects.filter((p) => (p.categories ?? []).includes(activeCategory));

    if (!visible.length) {
      gridEl.innerHTML = `<div class="empty-state">В этой категории пока нет проектов.</div>`;
      return;
    }

    gridEl.innerHTML = visible
      .map((project) => {
        const isFeatured = Boolean(
          project.featured && activeCategory === "all",
        );
        const maxTags = isFeatured ? 14 : 6;
        const tags = project.tags ?? [];
        const ghUrl = safeUrl(project.links?.github);
        const demoUrl = safeUrl(project.links?.demo);

        const links = [
          ghUrl
            ? `<a class="text-link" href="${ghUrl}" target="_blank" rel="noopener">${ICONS.github} Код</a>`
            : "",
          demoUrl
            ? `<a class="text-link" href="${demoUrl}" target="_blank" rel="noopener">${ICONS.play} Демо</a>`
            : "",
        ]
          .filter(Boolean)
          .join("");

        const fallbackNote =
          !links && project.nda
            ? `<span class="muted-note">Закрытый коммерческий репозиторий</span>`
            : "";

        return `
        <article
          class="card ${isFeatured ? "featured" : ""}"
          data-project-id="${escapeHtml(project.id)}"
          tabindex="0"
          role="button"
          aria-label="Подробнее о проекте ${escapeHtml(project.title)}"
        >
          <div class="card-top">
            <div class="badges">
              ${(project.badges ?? []).map((b) => `<span class="${getBadgeClass(b.type, BADGE_CLASSES)}">${escapeHtml(b.text)}</span>`).join("")}
            </div>
            <span class="card-period">${escapeHtml(project.period)}</span>
          </div>

          <h3 class="card-title">${escapeHtml(project.title)}</h3>
          <p class="card-subtitle">${escapeHtml(project.subtitle)}</p>

          ${
            project.metrics?.length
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
              : ""
          }

          ${project.result ? `<div class="card-result"><strong>Результат:</strong> ${escapeHtml(project.result)}</div>` : ""}

          <div class="tags">
            ${tags
              .slice(0, maxTags)
              .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
              .join("")}
            ${tags.length > maxTags ? `<span class="tag">+${tags.length - maxTags}</span>` : ""}
          </div>

          <div class="card-footer">
            <div class="card-links">${links || fallbackNote}</div>
            <span class="details-cta">Подробнее ${ICONS.arrow}</span>
          </div>
        </article>
      `;
      })
      .join("");
  }

  filtersEl.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-cat]");
    if (!btn) return;
    activeCategory = btn.getAttribute("data-cat");
    syncCategoryUrl(activeCategory);
    renderFilters();
    renderGrid();
  });

  gridEl.addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    const card = event.target.closest("[data-project-id]");
    if (!card) return;
    onSelectProject(projectsById.get(card.getAttribute("data-project-id")));
  });

  gridEl.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    if (event.target.closest("a")) return;
    const card = event.target.closest("[data-project-id]");
    if (!card) return;
    event.preventDefault();
    onSelectProject(projectsById.get(card.getAttribute("data-project-id")));
  });

  renderFilters();
  renderGrid();
}

import { DATA_PATHS } from "../config.js";

async function fetchJson(path) {
  const response = await fetch(path, { cache: "no-cache" });
  if (!response.ok) {
    throw new Error(`Не удалось загрузить ${path} (${response.status})`);
  }
  return response.json();
}

export async function loadPortfolioData() {
  const [profile, projectsPayload] = await Promise.all([
    fetchJson(DATA_PATHS.profile),
    fetchJson(DATA_PATHS.projects),
  ]);

  const categories = Array.isArray(projectsPayload.categories)
    ? projectsPayload.categories
    : [];

  const projects = Array.isArray(projectsPayload.projects)
    ? projectsPayload.projects.filter((project) => project.visible !== false)
    : [];

  return { profile, categories, projects };
}

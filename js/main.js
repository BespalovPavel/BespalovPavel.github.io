import { loadPortfolioData } from "./services/data.js";
import { initTheme } from "./services/theme.js";
import { createToast } from "./components/toast.js";
import { renderProfileChrome } from "./components/header.js";
import { renderAbout } from "./components/about.js";
import { initProjects } from "./components/projects.js";
import { createModal } from "./components/modal.js";

function renderErrorState(error) {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;
  grid.innerHTML = `
    <div class="error-banner">
      <strong>Не удалось загрузить данные портфолио.</strong><br />
      Если сайт открыт локально через <code>file://</code>, запусти его через локальный сервер:
      <code>python3 -m http.server 8000</code>.
    </div>
  `;
  console.error(error);
}

async function bootstrap() {
  initTheme();
  const showToast = createToast();
  const modal = createModal();

  try {
    const { profile, categories, projects } = await loadPortfolioData();
    renderProfileChrome(profile, showToast);
    renderAbout(profile);
    initProjects({ categories, projects }, modal.open);
  } catch (error) {
    renderErrorState(error);
  }
}

bootstrap();

import { escapeHtml } from "../utils/dom.js";

export function renderAbout(profile) {
  const timelineEl = document.getElementById("timeline");
  const skillsEl = document.getElementById("skill-groups");

  timelineEl.innerHTML = (profile.timeline ?? [])
    .map(
      (item) => `
    <div class="timeline-item">
      <div class="timeline-head">
        <span class="timeline-title">${escapeHtml(item.title)}</span>
        <span class="timeline-date">${escapeHtml(item.date)}</span>
      </div>
      <div class="timeline-sub">${escapeHtml(item.sub)}</div>
      <p class="timeline-desc">${escapeHtml(item.desc)}</p>
    </div>
  `,
    )
    .join("");

  skillsEl.innerHTML = (profile.skills ?? [])
    .map(
      (group) => `
    <div>
      <div class="skill-group-title">${escapeHtml(group.group)}</div>
      <div class="tags">
        ${(group.items ?? []).map((skill) => `<span class="tag">${escapeHtml(skill)}</span>`).join("")}
      </div>
    </div>
  `,
    )
    .join("");
}

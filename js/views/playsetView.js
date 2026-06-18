(() => {
  const sections = [
    ["relationships", "Relationships"],
    ["needs", "Needs"],
    ["objects", "Objects"],
    ["locations", "Locations"],
  ];

  function renderPlaysetView(playsetData) {
    const section = document.createElement("section");
    section.className = "playset-view";
    section.setAttribute("aria-labelledby", "playset-title");

    if (!playsetData) {
      section.innerHTML = `
        <h2 id="playset-title">Playset Viewer</h2>
        <p class="empty-state">Select Main Street to view playset details.</p>
      `;
      return section;
    }

    section.innerHTML = `
      <div class="section-heading">
        <h2 id="playset-title">${escapeHtml(playsetData.name)}</h2>
        <p>Playset reference</p>
      </div>
      <div class="accordion-list">
        ${sections.map(([key, title]) => createSectionMarkup(title, playsetData[key])).join("")}
      </div>
    `;

    return section;
  }

  function createSectionMarkup(title, groups = []) {
    const groupMarkup = groups.map((group) => `
      <article class="playset-group">
        <h3>${escapeHtml(group.category)}</h3>
        <ul>
          ${group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      </article>
    `).join("");

    return `
      <details class="accordion-card">
        <summary>${escapeHtml(title)}</summary>
        <div class="accordion-content">
          ${groupMarkup}
        </div>
      </details>
    `;
  }

  function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
  }

  window.FiascoViews = {
    ...window.FiascoViews,
    renderPlaysetView,
  };
})();

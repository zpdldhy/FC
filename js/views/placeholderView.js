(() => {
  function renderPlaceholderView(title) {
    const section = document.createElement("section");
    section.className = "screen";
    section.setAttribute("aria-labelledby", "placeholder-title");

    section.innerHTML = `
      <div class="screen-header">
        <p class="screen-kicker">Placeholder</p>
        <h1 id="placeholder-title" class="screen-title">${title}</h1>
        <p class="screen-copy">
          This screen is reserved for a later phase.
        </p>
      </div>
    `;

    return section;
  }

  window.FiascoViews = {
    ...window.FiascoViews,
    renderPlaceholderView,
  };
})();

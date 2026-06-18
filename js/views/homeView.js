(() => {
  function renderHomeView() {
    const section = document.createElement("section");
    section.className = "screen";
    section.setAttribute("aria-labelledby", "home-title");

    section.innerHTML = `
      <div class="screen-header">
        <p class="screen-kicker">Offline-first table companion</p>
        <h1 id="home-title" class="screen-title">Fiasco Companion</h1>
        <p class="screen-copy">
          A browser-based shell for managing a Fiasco session around the table.
        </p>
      </div>
      <ul class="action-grid" aria-label="App sections">
        <li><a class="action-link" href="#/setup">Setup</a></li>
        <li><a class="action-link" href="#/board">Board</a></li>
        <li><a class="action-link" href="#/tilt">Tilt</a></li>
        <li><a class="action-link" href="#/aftermath">Aftermath</a></li>
      </ul>
    `;

    return section;
  }

  window.FiascoViews = {
    ...window.FiascoViews,
    renderHomeView,
  };
})();

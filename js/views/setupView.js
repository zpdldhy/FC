(() => {
  const playerCounts = [3, 4, 5];
  const playsets = ["Main Street", "Boomtown", "Dragon Slayers"];

  function renderSetupView() {
    const section = document.createElement("section");
    section.className = "screen";
    section.setAttribute("aria-labelledby", "setup-title");

    section.append(createHeader());
    section.append(createWizard());

    return section;
  }

  function createHeader() {
    const header = document.createElement("div");
    header.className = "screen-header";
    header.innerHTML = `
      <p class="screen-kicker">Setup Wizard</p>
      <h1 id="setup-title" class="screen-title">Setup</h1>
      <p class="screen-copy">
        Choose a table size and temporary playset, then generate the starting dice pool.
      </p>
    `;

    return header;
  }

  function createWizard() {
    const form = document.createElement("form");
    form.className = "setup-form";
    form.noValidate = true;

    const state = window.FiascoState.getState();
    const playerField = createPlayerCountField(state.playerCount);
    const playsetField = createPlaysetField(state.selectedPlayset);
    const generateButton = createGenerateButton(state);
    const diceSection = createDiceSection(state.dicePool);
    const playsetSection = window.FiascoViews.renderPlaysetView(state.playsetData);

    form.append(playerField, playsetField, generateButton, diceSection, playsetSection);
    bindSetupEvents(form);

    return form;
  }

  function createPlayerCountField(selectedCount) {
    const field = document.createElement("fieldset");
    field.className = "form-field";

    const buttons = playerCounts.map((count) => {
      const isSelected = count === selectedCount;
      return `
        <button
          class="choice-button"
          type="button"
          data-player-count="${count}"
          aria-pressed="${isSelected}"
        >
          ${count}
        </button>
      `;
    }).join("");

    field.innerHTML = `
      <legend>Players</legend>
      <div class="choice-group" aria-label="Player count">
        ${buttons}
      </div>
    `;

    return field;
  }

  function createPlaysetField(selectedPlayset) {
    const field = document.createElement("label");
    field.className = "form-field";

    const options = playsets.map((playset) => {
      const selected = playset === selectedPlayset ? "selected" : "";
      return `<option value="${playset}" ${selected}>${playset}</option>`;
    }).join("");

    field.innerHTML = `
      <span>Temporary playset</span>
      <select name="playset">
        <option value="">Select a playset</option>
        ${options}
      </select>
    `;

    return field;
  }

  function createGenerateButton(state) {
    const button = document.createElement("button");
    button.className = "primary-button";
    button.type = "submit";
    button.textContent = "Generate Dice";
    button.disabled = !canGenerateDice(state);

    return button;
  }

  function createDiceSection(dicePool) {
    const section = document.createElement("section");
    section.className = "dice-panel";
    section.setAttribute("aria-labelledby", "dice-title");

    const sortedDice = window.FiascoDice.sortDiceAscending(dicePool);
    const diceMarkup = sortedDice.map((die) => (
      `<span class="die-chip" aria-label="Die value ${die}">${die}</span>`
    )).join("");

    section.innerHTML = `
      <div>
        <h2 id="dice-title">Remaining Dice</h2>
        <p>${sortedDice.length} dice</p>
      </div>
      <div class="dice-grid" aria-live="polite">
        ${diceMarkup || '<p class="empty-state">No dice generated yet.</p>'}
      </div>
    `;

    return section;
  }

  function bindSetupEvents(form) {
    form.addEventListener("click", (event) => {
      const button = event.target.closest("[data-player-count]");

      if (!button) {
        return;
      }

      window.FiascoState.setPlayerCount(Number(button.dataset.playerCount));
      replaceSetupView(form);
    });

    form.addEventListener("change", async (event) => {
      if (event.target.name !== "playset") {
        return;
      }

      const playsetName = event.target.value;
      window.FiascoState.setSelectedPlayset(playsetName);
      window.FiascoState.setPlaysetData(null);

      if (playsetName) {
        const playsetData = await window.FiascoDataLoader.loadPlayset(playsetName);
        window.FiascoState.setPlaysetData(playsetData);
      }

      replaceSetupView(form);
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const state = window.FiascoState.getState();

      if (!canGenerateDice(state)) {
        return;
      }

      const dicePool = window.FiascoDice.generateDicePool(state.playerCount);
      window.FiascoState.setDicePool(dicePool);
      replaceSetupView(form);
    });
  }

  function canGenerateDice(state) {
    return Boolean(state.playerCount && state.selectedPlayset);
  }

  function replaceSetupView(form) {
    const screen = form.closest(".screen");

    if (!screen) {
      return;
    }

    screen.replaceWith(renderSetupView());
  }

  window.FiascoViews = {
    ...window.FiascoViews,
    renderSetupView,
  };
})();

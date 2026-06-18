(() => {
  let selectedDieIndex = null;
  let selectedDie = null;
  let selectedCategory = "";
  let assignmentMessage = "";

  function renderTiltView() {
    const section = document.createElement("section");
    section.className = "screen";
    section.setAttribute("aria-labelledby", "tilt-title");

    const state = window.FiascoState.getState();
    const playsetData = state.playsetData;
    const tiltGroups = playsetData && Array.isArray(playsetData.tilt)
      ? playsetData.tilt
      : [];

    section.innerHTML = `
      <div class="screen-header">
        <p class="screen-kicker">Tilt Viewer</p>
        <h1 id="tilt-title" class="screen-title">Tilt</h1>
        <p class="screen-copy">
          Review the complications available for the selected playset.
        </p>
      </div>
      ${tiltGroups.length ? createTiltMarkup(tiltGroups) : createEmptyMarkup()}
      ${tiltGroups.length ? createAssignmentMarkup(state, tiltGroups) : ""}
      ${tiltGroups.length ? createAssignedMarkup(state.tiltSelections) : ""}
    `;

    bindTiltEvents(section);
    return section;
  }

  function createTiltMarkup(groups) {
    return `
      <div class="accordion-list">
        ${groups.map(createCategoryMarkup).join("")}
      </div>
    `;
  }

  function createCategoryMarkup(group) {
    return `
      <details class="accordion-card">
        <summary>${escapeHtml(group.category)}</summary>
        <div class="accordion-content">
          <article class="playset-group">
            <ul>
              ${group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
            </ul>
          </article>
        </div>
      </details>
    `;
  }

  function createEmptyMarkup() {
    return '<p class="empty-state">Select Main Street in Setup to view Tilt categories.</p>';
  }

  function createAssignmentMarkup(state, groups) {
    const sortedDice = window.FiascoDice.sortDiceAscending(state.dicePool);
    const categories = groups.map((group) => group.category);
    const canAssign = Boolean(
      selectedDieIndex !== null
      && selectedCategory
    );

    return `
      <section class="assignment-panel" aria-labelledby="tilt-assignment-title">
        <div class="section-heading">
          <h2 id="tilt-assignment-title">Assign Tilt</h2>
          <p>Select one remaining die and one Tilt category.</p>
          <p class="inline-status" data-tilt-assignment-message ${assignmentMessage ? "" : "hidden"}>
            ${escapeHtml(assignmentMessage)}
          </p>
        </div>
        <div class="assignment-group">
          <h3>Remaining Dice</h3>
          <div class="chip-grid">
            ${createDieChips(sortedDice)}
          </div>
        </div>
        <div class="assignment-group">
          <h3>Tilt Category</h3>
          <div class="chip-grid">
            ${createCategoryChips(categories)}
          </div>
        </div>
        <button class="primary-button" type="button" data-assign-tilt ${canAssign ? "" : "disabled"}>
          Assign Tilt
        </button>
      </section>
    `;
  }

  function createDieChips(dicePool) {
    if (!dicePool.length) {
      return '<p class="empty-state">No remaining dice.</p>';
    }

    return dicePool.map((die, index) => `
      <button
        class="select-chip"
        type="button"
        data-tilt-die-index="${index}"
        data-tilt-die-value="${die}"
        aria-pressed="${index === selectedDieIndex}"
      >
        ${die}
      </button>
    `).join("");
  }

  function createCategoryChips(categories) {
    return categories.map((category) => `
      <button
        class="select-chip category-chip"
        type="button"
        data-tilt-category="${escapeHtml(category)}"
        aria-pressed="${category === selectedCategory}"
      >
        ${escapeHtml(category)}
      </button>
    `).join("");
  }

  function createAssignedMarkup(selections) {
    const selectionMarkup = selections.map((selection) => (
      `<li>${escapeHtml(selection.category)} with die ${selection.die}</li>`
    )).join("");

    return `
      <section class="playset-view" aria-labelledby="assigned-tilt-title">
        <div class="section-heading">
          <h2 id="assigned-tilt-title">Assigned Tilt Selections</h2>
          <p>${selections.length} assigned</p>
        </div>
        ${selectionMarkup ? `
          <article class="playset-group">
            <ul>${selectionMarkup}</ul>
          </article>
        ` : '<p class="empty-state">No Tilt selections assigned.</p>'}
      </section>
    `;
  }

  function bindTiltEvents(section) {
    section.addEventListener("click", (event) => {
      const dieChip = event.target.closest("[data-tilt-die-value]");
      const categoryChip = event.target.closest("[data-tilt-category]");
      const assignButton = event.target.closest("[data-assign-tilt]");

      if (dieChip) {
        selectedDieIndex = Number(dieChip.dataset.tiltDieIndex);
        selectedDie = Number(dieChip.dataset.tiltDieValue);
        rerenderTilt(section);
        return;
      }

      if (categoryChip) {
        selectedCategory = categoryChip.dataset.tiltCategory;
        rerenderTilt(section);
        return;
      }

      if (assignButton && assignSelectedTilt()) {
        rerenderTilt(section);
      }
    });
  }

  function assignSelectedTilt() {
    if (selectedDieIndex === null || !selectedCategory) {
      showAssignmentMessage("Select one die and one Tilt category.");
      return false;
    }

    if (!window.FiascoState.consumeDie(selectedDie)) {
      showAssignmentMessage("That die is no longer available.");
      return false;
    }

    window.FiascoState.assignTilt({
      category: selectedCategory,
      die: selectedDie,
    });

    selectedDieIndex = null;
    selectedDie = null;
    selectedCategory = "";
    assignmentMessage = "";

    return true;
  }

  function showAssignmentMessage(message) {
    assignmentMessage = message;
    const status = document.querySelector("[data-tilt-assignment-message]");

    if (!status) {
      return;
    }

    status.textContent = message;
    status.hidden = false;
  }

  function rerenderTilt(section) {
    section.replaceWith(renderTiltView());
  }

  function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
  }

  window.FiascoViews = {
    ...window.FiascoViews,
    renderTiltView,
  };
})();

(() => {
  let calculationMessage = "";

  function renderAftermathView() {
    const section = document.createElement("section");
    section.className = "screen";
    section.setAttribute("aria-labelledby", "aftermath-title");

    const state = window.FiascoState.getState();
    const playsetData = state.playsetData;
    const aftermathGroups = playsetData && Array.isArray(playsetData.aftermath)
      ? playsetData.aftermath
      : [];

    section.innerHTML = `
      <div class="screen-header">
        <p class="screen-kicker">Aftermath Viewer</p>
        <h1 id="aftermath-title" class="screen-title">Aftermath</h1>
        <p class="screen-copy">
          Review the possible outcomes available for the selected playset.
        </p>
      </div>
      ${aftermathGroups.length ? createAftermathMarkup(aftermathGroups) : createEmptyMarkup()}
      ${aftermathGroups.length ? createCalculationMarkup(state.aftermathResult) : ""}
      ${aftermathGroups.length && state.aftermathResult ? createResultMarkup(state.aftermathResult) : ""}
    `;

    bindAftermathEvents(section);
    return section;
  }

  function createAftermathMarkup(groups) {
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
    return '<p class="empty-state">Select Main Street in Setup to view Aftermath categories.</p>';
  }

  function createCalculationMarkup(result) {
    const whiteValue = result ? result.whiteTotal : "";
    const blackValue = result ? result.blackTotal : "";

    return `
      <form class="setup-form" data-aftermath-form novalidate>
        <div class="section-heading">
          <h2>Calculate Aftermath</h2>
          <p>Enter the white and black dice totals.</p>
          <p class="inline-status" data-aftermath-message ${calculationMessage ? "" : "hidden"}>
            ${escapeHtml(calculationMessage)}
          </p>
        </div>
        <label class="form-field">
          <span>White total</span>
          <input type="number" name="whiteTotal" min="0" step="1" value="${whiteValue}" required>
        </label>
        <label class="form-field">
          <span>Black total</span>
          <input type="number" name="blackTotal" min="0" step="1" value="${blackValue}" required>
        </label>
        <button class="primary-button" type="submit">Calculate Difference</button>
      </form>
    `;
  }

  function createResultMarkup(result) {
    return `
      <section class="playset-view" aria-labelledby="aftermath-result-title">
        <div class="section-heading">
          <h2 id="aftermath-result-title">Latest Result</h2>
          <p>${createResultText(result)}</p>
        </div>
      </section>
    `;
  }

  function createResultText(result) {
    if (result.leadingColor === "tie") {
      return `Tie with a difference of ${result.difference}.`;
    }

    const color = result.leadingColor === "white" ? "White" : "Black";
    return `${color} leads by ${result.difference}.`;
  }

  function bindAftermathEvents(section) {
    const form = section.querySelector("[data-aftermath-form]");

    if (!form) {
      return;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      calculateAftermath(form, section);
    });
  }

  function calculateAftermath(form, section) {
    const formData = new FormData(form);
    const whiteValue = formData.get("whiteTotal");
    const blackValue = formData.get("blackTotal");
    const whiteTotal = Number(whiteValue);
    const blackTotal = Number(blackValue);

    if (!isValidTotal(whiteValue, whiteTotal) || !isValidTotal(blackValue, blackTotal)) {
      showCalculationMessage("Enter non-negative whole-number totals.");
      return;
    }

    window.FiascoState.setAftermathResult({
      whiteTotal,
      blackTotal,
      difference: Math.abs(whiteTotal - blackTotal),
      leadingColor: getLeadingColor(whiteTotal, blackTotal),
    });

    calculationMessage = "";
    section.replaceWith(renderAftermathView());
  }

  function isValidTotal(value, total) {
    return value !== "" && Number.isInteger(total) && total >= 0;
  }

  function getLeadingColor(whiteTotal, blackTotal) {
    if (whiteTotal === blackTotal) {
      return "tie";
    }

    return whiteTotal > blackTotal ? "white" : "black";
  }

  function showCalculationMessage(message) {
    calculationMessage = message;
    const status = document.querySelector("[data-aftermath-message]");

    if (!status) {
      return;
    }

    status.textContent = message;
    status.hidden = false;
  }

  function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
  }

  window.FiascoViews = {
    ...window.FiascoViews,
    renderAftermathView,
  };
})();

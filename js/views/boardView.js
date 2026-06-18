(() => {
  const center = { x: 160, y: 130 };
  const radius = 86;
  let selectedEdgeId = "";
  let selectedDieIndex = null;
  let selectedDie = null;
  let selectedCategory = "";
  let assignmentMessage = "";
  let selectedNeedCategory = "";
  let needAssignmentMessage = "";
  let selectedObjectCategory = "";
  let objectAssignmentMessage = "";
  let selectedLocationCategory = "";
  let locationAssignmentMessage = "";

  function renderBoardView() {
    const section = document.createElement("section");
    section.className = "screen";
    section.setAttribute("aria-labelledby", "board-title");

    const state = window.FiascoState.getState();
    const playerCount = state.playerCount || 0;
    const players = createPlayers(playerCount);
    const edges = createEdges(players);

    section.innerHTML = `
      <div class="screen-header">
        <p class="screen-kicker">Relationship Board</p>
        <h1 id="board-title" class="screen-title">Board</h1>
        <p class="screen-copy">
          Select a connection, choose one remaining die, and assign a relationship category.
        </p>
      </div>
      ${players.length ? createBoardMarkup(players, edges, state.relationships, state.needs, state.objects, state.locations) : createEmptyBoardMarkup()}
      ${players.length ? createAssignmentMarkup(state) : ""}
    `;

    bindBoardEvents(section);
    return section;
  }

  function createPlayers(playerCount) {
    return Array.from({ length: playerCount }, (_, index) => ({
      id: index + 1,
      label: `Player ${index + 1}`,
      ...getNodePosition(index, playerCount),
    }));
  }

  function getNodePosition(index, total) {
    const startAngle = -Math.PI / 2;
    const angle = startAngle + (index / total) * Math.PI * 2;

    return {
      x: center.x + Math.cos(angle) * radius,
      y: center.y + Math.sin(angle) * radius,
    };
  }

  function createEdges(players) {
    return players.map((player, index) => {
      const nextPlayer = players[(index + 1) % players.length];

      return {
        id: makeEdgeId(player.id, nextPlayer.id),
        from: player,
        to: nextPlayer,
      };
    });
  }

  function makeEdgeId(a, b) {
    const first = Math.min(a, b);
    const second = Math.max(a, b);

    return `edge-${first}-${second}`;
  }

  function createBoardMarkup(players, edges, relationships, needs, objects, locations) {
    return `
      <div class="board-panel">
        <svg class="board-svg" viewBox="0 0 320 300" role="img" aria-labelledby="board-svg-title">
          <title id="board-svg-title">Players connected by selectable relationship lines</title>
          ${createConnectionMarkup(edges, relationships)}
          ${createRelationshipLabelMarkup(edges, relationships)}
          ${createNeedLabelMarkup(edges, needs)}
          ${createObjectLabelMarkup(edges, objects)}
          ${createLocationLabelMarkup(edges, locations)}
          ${players.map(createNodeMarkup).join("")}
        </svg>
      </div>
    `;
  }

  function createConnectionMarkup(edges, relationships) {
    return edges.map((edge) => {
      const assigned = getAssignedRelationship(edge.id, relationships);
      const selectedClass = edge.id === selectedEdgeId ? " is-selected" : "";
      const assignedClass = assigned ? " is-assigned" : "";
      return `
        <g class="board-edge" data-edge-id="${edge.id}" tabindex="0" role="button" aria-label="Select ${edge.id}">
          <line
            class="board-hit-line"
            x1="${edge.from.x}"
            y1="${edge.from.y}"
            x2="${edge.to.x}"
            y2="${edge.to.y}"
          ></line>
          <line
            class="board-connection${selectedClass}${assignedClass}"
            x1="${edge.from.x}"
            y1="${edge.from.y}"
            x2="${edge.to.x}"
            y2="${edge.to.y}"
          ></line>
        </g>
      `;
    }).join("");
  }

  function createRelationshipLabelMarkup(edges, relationships) {
    return edges.map((edge) => {
      const assigned = getAssignedRelationship(edge.id, relationships);

      if (!assigned) {
        return "";
      }

      const x = (edge.from.x + edge.to.x) / 2;
      const y = (edge.from.y + edge.to.y) / 2;

      return `
        <g class="relationship-label">
          <rect x="${x - 33}" y="${y - 15}" width="66" height="30" rx="8"></rect>
          <text x="${x}" y="${y - 2}" text-anchor="middle">${escapeHtml(assigned.category)}</text>
          <text x="${x}" y="${y + 11}" text-anchor="middle">Die ${assigned.die}</text>
        </g>
      `;
    }).join("");
  }

  function createNeedLabelMarkup(edges, needs) {
    return edges.map((edge) => {
      const assigned = getAssignedNeed(edge.id, needs);

      if (!assigned) {
        return "";
      }

      const x = (edge.from.x + edge.to.x) / 2;
      const y = (edge.from.y + edge.to.y) / 2;

      return `
        <g class="need-label">
          <rect x="${x - 36}" y="${y - 38}" width="72" height="28" rx="8"></rect>
          <text x="${x}" y="${y - 27}" text-anchor="middle">Need</text>
          <text x="${x}" y="${y - 16}" text-anchor="middle">${escapeHtml(assigned.category)}</text>
        </g>
      `;
    }).join("");
  }

  function createObjectLabelMarkup(edges, objects) {
    return edges.map((edge) => {
      const assigned = getAssignedObject(edge.id, objects);

      if (!assigned) {
        return "";
      }

      const x = (edge.from.x + edge.to.x) / 2;
      const y = (edge.from.y + edge.to.y) / 2;

      return `
        <g class="object-label">
          <rect x="${x - 36}" y="${y + 10}" width="72" height="28" rx="8"></rect>
          <text x="${x}" y="${y + 21}" text-anchor="middle">Object</text>
          <text x="${x}" y="${y + 32}" text-anchor="middle">${escapeHtml(assigned.category)}</text>
        </g>
      `;
    }).join("");
  }

  function createLocationLabelMarkup(edges, locations) {
    return edges.map((edge) => {
      const assigned = getAssignedLocation(edge.id, locations);

      if (!assigned) {
        return "";
      }

      const x = (edge.from.x + edge.to.x) / 2;
      const y = (edge.from.y + edge.to.y) / 2;

      return `
        <g class="location-label">
          <rect x="${x - 36}" y="${y + 42}" width="72" height="28" rx="8"></rect>
          <text x="${x}" y="${y + 53}" text-anchor="middle">Location</text>
          <text x="${x}" y="${y + 64}" text-anchor="middle">${escapeHtml(assigned.category)}</text>
        </g>
      `;
    }).join("");
  }

  function createNodeMarkup(player) {
    return `
      <g class="board-node">
        <circle cx="${player.x}" cy="${player.y}" r="27"></circle>
        <text x="${player.x}" y="${player.y + 4}" text-anchor="middle">P${player.id}</text>
      </g>
    `;
  }

  function createEmptyBoardMarkup() {
    return `
      <div class="board-panel">
        <p class="empty-state">Choose a player count in Setup to render the board.</p>
      </div>
    `;
  }

  function createAssignmentMarkup(state) {
    const selectedRelationship = selectedEdgeId
      ? getAssignedRelationship(selectedEdgeId, state.relationships)
      : null;
    const sortedDice = window.FiascoDice.sortDiceAscending(state.dicePool);
    const categories = getRelationshipCategories(state.playsetData);
    const needs = getNeedCategories(state.playsetData);
    const objects = getObjectCategories(state.playsetData);
    const locations = getLocationCategories(state.playsetData);
    const selectedNeed = selectedEdgeId
      ? getAssignedNeed(selectedEdgeId, state.needs)
      : null;
    const selectedObject = selectedEdgeId
      ? getAssignedObject(selectedEdgeId, state.objects)
      : null;
    const selectedLocation = selectedEdgeId
      ? getAssignedLocation(selectedEdgeId, state.locations)
      : null;
    const canAssign = Boolean(
      selectedEdgeId
      && selectedDieIndex !== null
      && selectedDie
      && selectedCategory
      && !selectedRelationship
    );
    const canAssignNeed = Boolean(
      selectedEdgeId
      && selectedNeedCategory
      && !selectedNeed
    );
    const canAssignObject = Boolean(
      selectedEdgeId
      && selectedObjectCategory
      && !selectedObject
    );
    const canAssignLocation = Boolean(
      selectedEdgeId
      && selectedLocationCategory
      && !selectedLocation
    );

    return `
      <section class="assignment-panel" aria-labelledby="assignment-title">
        <div class="section-heading">
          <h2 id="assignment-title">Assign Relationship</h2>
          <p>${getAssignmentStatus(selectedRelationship)}</p>
          <p class="inline-status" data-assignment-message ${assignmentMessage ? "" : "hidden"}>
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
          <h3>Relationship Category</h3>
          <div class="chip-grid">
            ${createCategoryChips(categories)}
          </div>
        </div>
        <button class="primary-button" type="button" data-assign-relationship ${canAssign ? "" : "disabled"}>
          Assign Relationship
        </button>
      </section>
      <section class="assignment-panel" aria-labelledby="need-title">
        <div class="section-heading">
          <h2 id="need-title">Assign Need</h2>
          <p>${getNeedAssignmentStatus(selectedNeed)}</p>
          <p class="inline-status" data-need-assignment-message ${needAssignmentMessage ? "" : "hidden"}>
            ${escapeHtml(needAssignmentMessage)}
          </p>
        </div>
        <div class="assignment-group">
          <h3>Needs</h3>
          <div class="chip-grid">
            ${createNeedChips(needs)}
          </div>
        </div>
        <button class="primary-button" type="button" data-assign-need ${canAssignNeed ? "" : "disabled"}>
          Assign Need
        </button>
      </section>
      <section class="assignment-panel" aria-labelledby="object-title">
        <div class="section-heading">
          <h2 id="object-title">Assign Object</h2>
          <p>${getObjectAssignmentStatus(selectedObject)}</p>
          <p class="inline-status" data-object-assignment-message ${objectAssignmentMessage ? "" : "hidden"}>
            ${escapeHtml(objectAssignmentMessage)}
          </p>
        </div>
        <div class="assignment-group">
          <h3>Objects</h3>
          <div class="chip-grid">
            ${createObjectChips(objects)}
          </div>
        </div>
        <button class="primary-button" type="button" data-assign-object ${canAssignObject ? "" : "disabled"}>
          Assign Object
        </button>
      </section>
      <section class="assignment-panel" aria-labelledby="location-title">
        <div class="section-heading">
          <h2 id="location-title">Assign Location</h2>
          <p>${getLocationAssignmentStatus(selectedLocation)}</p>
          <p class="inline-status" data-location-assignment-message ${locationAssignmentMessage ? "" : "hidden"}>
            ${escapeHtml(locationAssignmentMessage)}
          </p>
        </div>
        <div class="assignment-group">
          <h3>Locations</h3>
          <div class="chip-grid">
            ${createLocationChips(locations)}
          </div>
        </div>
        <button class="primary-button" type="button" data-assign-location ${canAssignLocation ? "" : "disabled"}>
          Assign Location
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
        data-die-index="${index}"
        data-die-value="${die}"
        aria-pressed="${index === selectedDieIndex}"
      >
        ${die}
      </button>
    `).join("");
  }

  function createCategoryChips(categories) {
    if (!categories.length) {
      return '<p class="empty-state">Select Main Street in Setup to load relationship categories.</p>';
    }

    return categories.map((category) => `
      <button
        class="select-chip category-chip"
        type="button"
        data-category="${escapeHtml(category)}"
        aria-pressed="${category === selectedCategory}"
      >
        ${escapeHtml(category)}
      </button>
    `).join("");
  }

  function createNeedChips(needs) {
    if (!needs.length) {
      return '<p class="empty-state">Select Main Street in Setup to load need categories.</p>';
    }

    return needs.map((category) => `
      <button
        class="select-chip category-chip"
        type="button"
        data-need-category="${escapeHtml(category)}"
        aria-pressed="${category === selectedNeedCategory}"
      >
        ${escapeHtml(category)}
      </button>
    `).join("");
  }

  function createObjectChips(objects) {
    if (!objects.length) {
      return '<p class="empty-state">Select Main Street in Setup to load object categories.</p>';
    }

    return objects.map((category) => `
      <button
        class="select-chip category-chip"
        type="button"
        data-object-category="${escapeHtml(category)}"
        aria-pressed="${category === selectedObjectCategory}"
      >
        ${escapeHtml(category)}
      </button>
    `).join("");
  }

  function createLocationChips(locations) {
    if (!locations.length) {
      return '<p class="empty-state">Select Main Street in Setup to load location categories.</p>';
    }

    return locations.map((category) => `
      <button
        class="select-chip category-chip"
        type="button"
        data-location-category="${escapeHtml(category)}"
        aria-pressed="${category === selectedLocationCategory}"
      >
        ${escapeHtml(category)}
      </button>
    `).join("");
  }

  function getAssignmentStatus(relationship) {
    if (!selectedEdgeId) {
      return "Select a connection line on the board.";
    }

    if (relationship) {
      return `${relationship.category} assigned with die ${relationship.die}.`;
    }

    return `Selected ${selectedEdgeId}.`;
  }

  function getRelationshipCategories(playsetData) {
    if (!playsetData || !Array.isArray(playsetData.relationships)) {
      return [];
    }

    return playsetData.relationships.map((relationship) => relationship.category);
  }

  function getNeedCategories(playsetData) {
    if (!playsetData || !Array.isArray(playsetData.needs)) {
      return [];
    }

    return playsetData.needs.map((need) => need.category);
  }

  function getObjectCategories(playsetData) {
    if (!playsetData || !Array.isArray(playsetData.objects)) {
      return [];
    }

    return playsetData.objects.map((object) => object.category);
  }

  function getLocationCategories(playsetData) {
    if (!playsetData || !Array.isArray(playsetData.locations)) {
      return [];
    }

    return playsetData.locations.map((location) => location.category);
  }

  function getAssignedRelationship(edgeId, relationships) {
    return relationships.find((relationship) => relationship.edgeId === edgeId) || null;
  }

  function getAssignedNeed(edgeId, needs) {
    return needs.find((need) => need.edgeId === edgeId) || null;
  }

  function getAssignedObject(edgeId, objects) {
    return objects.find((object) => object.edgeId === edgeId) || null;
  }

  function getAssignedLocation(edgeId, locations) {
    return locations.find((location) => location.edgeId === edgeId) || null;
  }

  function bindBoardEvents(section) {
    section.addEventListener("click", (event) => {
      const edge = event.target.closest("[data-edge-id]");
      const dieChip = event.target.closest("[data-die-value]");
      const categoryChip = event.target.closest("[data-category]");
      const needChip = event.target.closest("[data-need-category]");
      const objectChip = event.target.closest("[data-object-category]");
      const locationChip = event.target.closest("[data-location-category]");
      const assignButton = event.target.closest("[data-assign-relationship]");
      const assignNeedButton = event.target.closest("[data-assign-need]");
      const assignObjectButton = event.target.closest("[data-assign-object]");
      const assignLocationButton = event.target.closest("[data-assign-location]");

      if (edge) {
        selectEdge(edge.dataset.edgeId);
        rerenderBoard(section);
        return;
      }

      if (dieChip) {
        selectedDieIndex = Number(dieChip.dataset.dieIndex);
        selectedDie = Number(dieChip.dataset.dieValue);
        rerenderBoard(section);
        return;
      }

      if (categoryChip) {
        selectedCategory = categoryChip.dataset.category;
        rerenderBoard(section);
        return;
      }

      if (needChip) {
        selectedNeedCategory = needChip.dataset.needCategory;
        rerenderBoard(section);
        return;
      }

      if (objectChip) {
        selectedObjectCategory = objectChip.dataset.objectCategory;
        rerenderBoard(section);
        return;
      }

      if (locationChip) {
        selectedLocationCategory = locationChip.dataset.locationCategory;
        rerenderBoard(section);
        return;
      }

      if (assignButton) {
        if (assignSelectedRelationship()) {
          rerenderBoard(section);
        }
      }

      if (assignNeedButton) {
        if (assignSelectedNeed()) {
          rerenderBoard(section);
        }
      }

      if (assignObjectButton) {
        if (assignSelectedObject()) {
          rerenderBoard(section);
        }
      }

      if (assignLocationButton) {
        if (assignSelectedLocation()) {
          rerenderBoard(section);
        }
      }
    });

    section.addEventListener("keydown", (event) => {
      const edge = event.target.closest("[data-edge-id]");

      if (!edge || !["Enter", " "].includes(event.key)) {
        return;
      }

      event.preventDefault();
      selectEdge(edge.dataset.edgeId);
      rerenderBoard(section);
    });
  }

  function selectEdge(edgeId) {
    selectedEdgeId = edgeId;
    selectedDieIndex = null;
    selectedDie = null;
    selectedCategory = "";
    selectedNeedCategory = "";
    selectedObjectCategory = "";
    selectedLocationCategory = "";
    assignmentMessage = "";
    needAssignmentMessage = "";
    objectAssignmentMessage = "";
    locationAssignmentMessage = "";
  }

  function assignSelectedRelationship() {
    const state = window.FiascoState.getState();

    if (!selectedEdgeId || selectedDieIndex === null || !selectedDie || !selectedCategory) {
      showRelationshipMessage("Select a connection, die, and relationship category.");
      return false;
    }

    if (getAssignedRelationship(selectedEdgeId, state.relationships)) {
      showRelationshipMessage("That connection already has a relationship.");
      return false;
    }

    if (!window.FiascoState.consumeDie(selectedDie)) {
      showRelationshipMessage("That die is no longer available.");
      return false;
    }

    window.FiascoState.assignRelationship({
      edgeId: selectedEdgeId,
      category: selectedCategory,
      die: selectedDie,
    });

    selectedDieIndex = null;
    selectedDie = null;
    selectedCategory = "";
    assignmentMessage = "";

    return true;
  }

  function assignSelectedNeed() {
    const state = window.FiascoState.getState();

    if (!selectedEdgeId || !selectedNeedCategory) {
      showNeedMessage("Select a connection and need category.");
      return false;
    }

    if (getAssignedNeed(selectedEdgeId, state.needs)) {
      showNeedMessage("That connection already has a need.");
      return false;
    }

    if (!window.FiascoState.assignNeed({
      edgeId: selectedEdgeId,
      category: selectedNeedCategory,
    })) {
      showNeedMessage("That connection already has a need.");
      return false;
    }

    selectedNeedCategory = "";
    needAssignmentMessage = "";

    return true;
  }

  function assignSelectedObject() {
    const state = window.FiascoState.getState();

    if (!selectedEdgeId || !selectedObjectCategory) {
      showObjectMessage("Select a connection and object category.");
      return false;
    }

    if (getAssignedObject(selectedEdgeId, state.objects)) {
      showObjectMessage("That connection already has an object.");
      return false;
    }

    if (!window.FiascoState.assignObject({
      edgeId: selectedEdgeId,
      category: selectedObjectCategory,
    })) {
      showObjectMessage("That connection already has an object.");
      return false;
    }

    selectedObjectCategory = "";
    objectAssignmentMessage = "";

    return true;
  }

  function assignSelectedLocation() {
    const state = window.FiascoState.getState();

    if (!selectedEdgeId || !selectedLocationCategory) {
      showLocationMessage("Select a connection and location category.");
      return false;
    }

    if (getAssignedLocation(selectedEdgeId, state.locations)) {
      showLocationMessage("That connection already has a location.");
      return false;
    }

    if (!window.FiascoState.assignLocation({
      edgeId: selectedEdgeId,
      category: selectedLocationCategory,
    })) {
      showLocationMessage("That connection already has a location.");
      return false;
    }

    selectedLocationCategory = "";
    locationAssignmentMessage = "";

    return true;
  }

  function rerenderBoard(section) {
    section.replaceWith(renderBoardView());
  }

  function showRelationshipMessage(message) {
    assignmentMessage = message;
    showAssignmentMessage("[data-assignment-message]", message);
  }

  function showNeedMessage(message) {
    needAssignmentMessage = message;
    showAssignmentMessage("[data-need-assignment-message]", message);
  }

  function showObjectMessage(message) {
    objectAssignmentMessage = message;
    showAssignmentMessage("[data-object-assignment-message]", message);
  }

  function showLocationMessage(message) {
    locationAssignmentMessage = message;
    showAssignmentMessage("[data-location-assignment-message]", message);
  }

  function showAssignmentMessage(selector, message) {
    const status = document.querySelector(selector);

    if (!status) {
      return;
    }

    status.textContent = message;
    status.hidden = false;
  }

  function getNeedAssignmentStatus(need) {
    if (!selectedEdgeId) {
      return "Select a connection line on the board.";
    }

    if (need) {
      return `${need.category} assigned.`;
    }

    return `Selected ${selectedEdgeId}.`;
  }

  function getObjectAssignmentStatus(object) {
    if (!selectedEdgeId) {
      return "Select a connection line on the board.";
    }

    if (object) {
      return `${object.category} assigned.`;
    }

    return `Selected ${selectedEdgeId}.`;
  }

  function getLocationAssignmentStatus(location) {
    if (!selectedEdgeId) {
      return "Select a connection line on the board.";
    }

    if (location) {
      return `${location.category} assigned.`;
    }

    return `Selected ${selectedEdgeId}.`;
  }

  function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
  }

  window.FiascoViews = {
    ...window.FiascoViews,
    renderBoardView,
  };
})();

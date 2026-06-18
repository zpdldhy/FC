(() => {
  const state = {
    playerCount: null,
    selectedPlayset: "",
    dicePool: [],
    playsetData: null,
    relationships: [],
    needs: [],
    objects: [],
    locations: [],
    tiltSelections: [],
    aftermathResult: null,
  };

  function getState() {
    return {
      playerCount: state.playerCount,
      selectedPlayset: state.selectedPlayset,
      dicePool: [...state.dicePool],
      playsetData: cloneData(state.playsetData),
      relationships: cloneData(state.relationships),
      needs: cloneData(state.needs),
      objects: cloneData(state.objects),
      locations: cloneData(state.locations),
      tiltSelections: cloneData(state.tiltSelections),
      aftermathResult: cloneData(state.aftermathResult),
    };
  }

  function setPlayerCount(playerCount) {
    state.playerCount = playerCount;
  }

  function setSelectedPlayset(playset) {
    state.selectedPlayset = playset;
  }

  function setDicePool(dicePool) {
    state.dicePool = [...dicePool];
  }

  function consumeDie(value) {
    const dieIndex = state.dicePool.indexOf(value);

    if (dieIndex === -1) {
      return false;
    }

    state.dicePool = [
      ...state.dicePool.slice(0, dieIndex),
      ...state.dicePool.slice(dieIndex + 1),
    ];

    return true;
  }

  function setPlaysetData(playsetData) {
    state.playsetData = cloneData(playsetData);
  }

  function assignRelationship(relationship) {
    if (getRelationshipByEdge(relationship.edgeId)) {
      return false;
    }

    state.relationships = [
      ...state.relationships,
      { ...relationship },
    ];

    return true;
  }

  function assignNeed(need) {
    if (getNeedByEdge(need.edgeId)) {
      return false;
    }

    state.needs = [
      ...state.needs,
      { ...need },
    ];

    return true;
  }

  function assignObject(object) {
    if (getObjectByEdge(object.edgeId)) {
      return false;
    }

    state.objects = [
      ...state.objects,
      { ...object },
    ];

    return true;
  }

  function assignLocation(location) {
    if (getLocationByEdge(location.edgeId)) {
      return false;
    }

    state.locations = [
      ...state.locations,
      { ...location },
    ];

    return true;
  }

  function assignTilt(tiltSelection) {
    state.tiltSelections = [
      ...state.tiltSelections,
      { ...tiltSelection },
    ];
  }

  function setAftermathResult(aftermathResult) {
    state.aftermathResult = cloneData(aftermathResult);
  }

  function getRelationshipByEdge(edgeId) {
    return state.relationships.find((relationship) => relationship.edgeId === edgeId) || null;
  }

  function getNeedByEdge(edgeId) {
    return state.needs.find((need) => need.edgeId === edgeId) || null;
  }

  function getObjectByEdge(edgeId) {
    return state.objects.find((object) => object.edgeId === edgeId) || null;
  }

  function getLocationByEdge(edgeId) {
    return state.locations.find((location) => location.edgeId === edgeId) || null;
  }

  function cloneData(value) {
    return value ? JSON.parse(JSON.stringify(value)) : null;
  }

  window.FiascoState = {
    getState,
    setPlayerCount,
    setSelectedPlayset,
    setDicePool,
    consumeDie,
    setPlaysetData,
    assignRelationship,
    getRelationshipByEdge,
    assignNeed,
    getNeedByEdge,
    assignObject,
    getObjectByEdge,
    assignLocation,
    getLocationByEdge,
    assignTilt,
    setAftermathResult,
  };
})();

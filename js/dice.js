(() => {
  function rollDie() {
    return Math.floor(Math.random() * 6) + 1;
  }

  function generateDicePool(playerCount) {
    const diceCount = playerCount * 4;

    return Array.from({ length: diceCount }, rollDie);
  }

  function sortDiceAscending(dicePool) {
    return [...dicePool].sort((a, b) => a - b);
  }

  window.FiascoDice = {
    generateDicePool,
    sortDiceAscending,
  };
})();

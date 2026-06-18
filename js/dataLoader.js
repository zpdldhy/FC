(() => {
  const localPlaysets = {
    "Main Street": {
      name: "Main Street",
      relationships: [
        {
          category: "Family",
          items: ["Parent and child", "Estranged siblings", "In-laws with a secret"],
        },
        {
          category: "Work",
          items: ["Boss and assistant", "Business partners", "Rival contractors"],
        },
        {
          category: "Community",
          items: ["Old friends", "Local official and petitioner", "Neighbors at war"],
        },
      ],
      needs: [
        {
          category: "To Get Out",
          items: ["Of a crushing debt", "Of a bad marriage", "Of town before sunrise"],
        },
        {
          category: "To Get Even",
          items: ["With the person who ruined you", "With a smug local hero", "With your own family"],
        },
      ],
      objects: [
        {
          category: "Valuable",
          items: ["A locked cash box", "A rare coin collection", "A signed confession"],
        },
        {
          category: "Dangerous",
          items: ["A stolen pistol", "A leaking gas can", "A bag of unmarked pills"],
        },
      ],
      locations: [
        {
          category: "Downtown",
          items: ["The diner after closing", "A cramped legal office", "The alley behind the pharmacy"],
        },
        {
          category: "Outskirts",
          items: ["A foreclosed farmhouse", "The county road bridge", "A storage unit by the highway"],
        },
      ],
      tilt: [
        {
          category: "Mayhem",
          items: [
            "Something precious is wrecked",
            "A dangerous situation gets out of control",
            "An act of violence changes everything",
          ],
        },
        {
          category: "Tragedy",
          items: [
            "A sudden death shocks everyone",
            "Someone loses what matters most",
            "A painful truth arrives too late",
          ],
        },
        {
          category: "Guilt",
          items: [
            "A secret becomes impossible to hide",
            "Someone innocent takes the blame",
            "A confession creates a worse problem",
          ],
        },
        {
          category: "Failure",
          items: [
            "A careful plan collapses",
            "The wrong person gains the upper hand",
            "Success slips away at the last moment",
          ],
        },
      ],
      aftermath: [
        {
          category: "Strong Finish",
          items: [
            "You come through the disaster in good shape",
            "A hard lesson leaves you with a fresh start",
            "Someone recognizes what you managed to save",
          ],
        },
        {
          category: "Mixed Outcome",
          items: [
            "You survive, but the cost follows you",
            "Something important is saved and something else is lost",
            "The immediate trouble ends without real closure",
          ],
        },
        {
          category: "Hard Ending",
          items: [
            "The consequences arrive all at once",
            "Your reputation and plans fall apart",
            "Someone else walks away with what you wanted",
          ],
        },
      ],
    },
  };

  const playsetFiles = {
    "Main Street": "data/playsets/main-street.json",
  };

  async function loadPlayset(playsetName) {
    const filePath = playsetFiles[playsetName];

    if (!filePath || window.location.protocol === "file:") {
      return clonePlayset(localPlaysets[playsetName] || null);
    }

    try {
      const response = await fetch(filePath);

      if (!response.ok) {
        return clonePlayset(localPlaysets[playsetName] || null);
      }

      return response.json();
    } catch (error) {
      return clonePlayset(localPlaysets[playsetName] || null);
    }
  }

  function clonePlayset(playset) {
    return playset ? JSON.parse(JSON.stringify(playset)) : null;
  }

  window.FiascoDataLoader = {
    loadPlayset,
  };
})();

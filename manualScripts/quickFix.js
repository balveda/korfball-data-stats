const { LOCAL_MONGO_URI } = require("../manualScripts/connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const WkMatches = require("../models/wk/wkMatches");
const WkMatchPlayers = require("../models/wk/wkMatchPlayers");
const WkPlayers = require("../models/wk/wkPlayers");
const WkActions = require("../models/wk/wkActions");
const TempPlayers = require("../models/wk/tempWkPlayers");

const formatPlayerUrl = (playerName) => {
  return (
    playerName
      .replace(/\s+/g, " ")
      .trim()
      // .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replaceAll(" ", "-")
  );
};

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      await WkMatches.updateMany(
        { competitonId: 156 },
        {
          $set: {
            endMatchProcessedWkData: false,
          },
        }
      );
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();

const { LOCAL_MONGO_URI } = require("../manualScripts/connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const WkMatches = require("../models/wk/wkMatches");
const WkMatchPlayers = require("../models/wk/wkMatchPlayers");
const WkActions = require("../models/wk/wkActions");
const WkCompetitions = require("../models/wk/wkCompetitions");

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const competitionId = 161;
      await WkMatches.deleteMany({ competitionId });
      await WkMatchPlayers.deleteMany({ competitionId });
      await WkActions.deleteMany({ competitionId });
      await WkCompetitions.deleteMany({ competitionId });
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();

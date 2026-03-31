const { LOCAL_MONGO_URI } = require("../manualScripts/connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const WkMatches = require("../models/wk/wkMatches");
const TempPlayers = require("../models/wk/tempWkPlayers");
const WkPlayers = require("../models/wk/wkPlayers");
const WkMatchPlayers = require("../models/wk/wkMatchPlayers");

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const competitionPlayerIds = await WkMatchPlayers.find({
        competitionId: 156,
      }).distinct("playerId");
      const tempPlayers = await TempPlayers.find();
      const wkPlayersId = await WkPlayers.find({
        playerId: { $in: competitionPlayerIds },
        ageAtWKC2023: null,
      }).distinct("playerId");
      for (const playerId of wkPlayersId) {
        const tempPlayer = await TempPlayers.findOne({
          playerId,
        });
        if (tempPlayer) {
          await WkPlayers.findOneAndUpdate(
            { playerId },
            {
              $set: {
                ageAtWKC2023: tempPlayer.age,
              },
            }
          );
        } else {
          "no temp player", playerId;
        }
      }
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();

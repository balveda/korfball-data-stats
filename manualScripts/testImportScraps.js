const { LOCAL_MONGO_URI } = require("../manualScripts/connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const { importWkCompetitionData } = require("../controllers/wkImport");

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const data = await importWkCompetitionData(147);
      const {
        competitionMatchPlayers,
        competitionActions,
        competitionMatches,
        teamsToSave,
        wkPlayersToSave,
        refereesToUpsert,
        linkedPlayers,
      } = data;
      const changeFromIds = linkedPlayers.map((p) => p.changeFromId);
      const changeToIds = linkedPlayers.map((p) => p.changeToId);
      console.info(
        "good",
        competitionMatchPlayers
          .filter((p) => changeToIds.includes(p.playerId))
          .map((p) => p.playerId)
      );
      console.info(
        "good",
        competitionActions
          .filter((p) => changeToIds.includes(p.playerId))
          .map((p) => p.playerId)
      );
      console.info(
        "good",
        competitionActions
          .filter((p) => changeToIds.includes(p.playerInId))
          .map((p) => p.playerInId)
      );
      console.info(
        "good",
        competitionActions
          .filter((p) => changeToIds.includes(p.playerOutId))
          .map((p) => p.playerOutId)
      );
      console.info(
        "bad",
        competitionMatchPlayers
          .filter((p) => changeFromIds.includes(p.playerId))
          .map((p) => p.playerId)
      );
      console.info(
        "in",
        competitionActions
          .filter((p) => changeFromIds.includes(p.playerId))
          .map((p) => p.playerId)
      );
      console.info(
        "bad",
        competitionActions
          .filter((p) => changeFromIds.includes(p.playerInId))
          .map((p) => p.playerInId)
      );
      console.info(
        "bad",
        competitionActions
          .filter((p) => changeFromIds.includes(p.playerOutId))
          .map((p) => p.playerOutId)
      );
      console.info(competitionMatches.length);

      console.info(teamsToSave.length);
      console.info(wkPlayersToSave.length);
      console.info(refereesToUpsert.length);
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();

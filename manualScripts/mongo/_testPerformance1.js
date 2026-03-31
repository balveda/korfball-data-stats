const { LOCAL_MONGO_URI } = require("../connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const { importWkCompetitionData } = require("../../controllers/wkImport");

const timeFunctionMultipleAsync = async (asyncFn, ...args) => {
  const times = [];
  let functionReturn;
  const runTimes = 1;
  for (let i = 0; i < runTimes; i++) {
    const startTime = performance.now();
    const res = await asyncFn(...args);
    if (!functionReturn) {
      functionReturn = res;
    }
    const endTime = performance.now();

    times.push(endTime - startTime);
  }

  const maxTime = Math.max(...times);
  const minTime = Math.min(...times);
  const avgTime = times.reduce((sum, time) => sum + time, 0) / times.length;

  return {
    functionReturn,
    maxTime: (maxTime / 1000).toFixed(1),
    minTime: (minTime / 1000).toFixed(1),
    avgTime: (avgTime / 1000).toFixed(1),
  };
};

(async function example() {
  try {
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const result = await timeFunctionMultipleAsync(
        importWkCompetitionData,
        119
      );
      const {
        competitionMatchPlayers,
        competitionActions,
        competitionMatches,
        teamsToSave,
        wkPlayersToSave,
        refereesToUpsert,
        linkedPlayers,
      } = result.functionReturn;
      const changeFromIds = linkedPlayers.map((p) => p.changeFromId);
      const changeToIds = linkedPlayers.map((p) => p.changeToId);
      console.log(
        "good",
        competitionMatchPlayers
          .filter((p) => changeToIds.includes(p.playerId))
          .map((p) => p.playerId)
      );
      console.log(
        "good",
        competitionActions
          .filter((p) => changeToIds.includes(p.playerId))
          .map((p) => p.playerId)
      );
      console.log(
        "good",
        competitionActions
          .filter((p) => changeToIds.includes(p.playerInId))
          .map((p) => p.playerInId)
      );
      console.log(
        "good",
        competitionActions
          .filter((p) => changeToIds.includes(p.playerOutId))
          .map((p) => p.playerOutId)
      );
      console.log(
        "bad",
        competitionMatchPlayers
          .filter((p) => changeFromIds.includes(p.playerId))
          .map((p) => p.playerId)
      );
      console.log(
        "in",
        competitionActions
          .filter((p) => changeFromIds.includes(p.playerId))
          .map((p) => p.playerId)
      );
      console.log(
        "bad",
        competitionActions
          .filter((p) => changeFromIds.includes(p.playerInId))
          .map((p) => p.playerInId)
      );
      console.log(
        "bad",
        competitionActions
          .filter((p) => changeFromIds.includes(p.playerOutId))
          .map((p) => p.playerOutId)
      );
      console.log(competitionMatches.length);

      console.log(teamsToSave.length);
      console.log(wkPlayersToSave.length);
      console.log(refereesToUpsert.length);

      console.log(result.avgTime);
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();

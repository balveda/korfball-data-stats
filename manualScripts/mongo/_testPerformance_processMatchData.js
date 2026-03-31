const { LOCAL_MONGO_URI } = require("../connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const WkMatchPlayers = require("../../models/wk/wkMatchPlayers");
const WkPlayers = require("../../models/wk/wkPlayers");
const WkActions = require("../../models/wk/wkActions");
const WkMatches = require("../../models/wk/wkMatches");

const processMatchWkDataFast = async ({ match }) => {
  console.log(match);
  const { matchId, competitionId, seniorInternationalMatch } = match;
  const matchPlayers = await WkMatchPlayers.find({ matchId });
  const players = await WkPlayers.find({
    playerId: { $in: matchPlayers.map((p) => p.playerId) },
  });
  const actions = await WkActions.find({
    matchId,
  });
  for (const player of players) {
    const matchPlayer = matchPlayers.find(
      (p) => p.playerId === player.playerId
    );
    const matchStats = await getWkPlayerMatchStatsFast({
      matchPlayer,
      actions,
    });
    matchStats.matchId = matchId;
    matchStats.competitionId = competitionId;
    matchStats.seniorInternationalMatch = seniorInternationalMatch;
    matchStats.teamId = matchPlayer.teamId;
    player.matchesStats = [
      ...player.matchesStats.filter((s) => s.matchId !== matchId),
      matchStats,
    ];
  }
  return players;
};

const getWkPlayerMatchStatsFast = async ({ matchPlayer, actions }) => {
  const { playerId } = matchPlayer;
  const goals = actions.reduce(
    (acc, val) => acc + (val.playerId === playerId ? 1 : 0),
    0
  );
  const subbedIn = actions.reduce(
    (acc, val) => acc + (val.playerInId === playerId ? 1 : 0),
    0
  );
  const subbedOut = actions.reduce(
    (acc, val) => acc + (val.playerOutId === playerId ? 1 : 0),
    0
  );
  const timeOnPitch = await getPlayerMatchTimeFast({
    matchPlayer,
    actions,
  });
  return { goals, subbedIn, subbedOut, timeOnPitch, playerId };
};

const getPlayerMatchTimeFast = async ({ matchPlayer, actions }) => {
  const { playerId } = matchPlayer;
  const startTimes = ["A", "D"].includes(matchPlayer.position) ? [0] : [];
  const endTimes = [];
  const subActions = actions.filter((a) => a.type === "substitution");
  for (const subAction of subActions) {
    if (subAction.playerInId === playerId) {
      startTimes.push(subAction.matchTimeSeconds);
    } else {
      if (subAction.playerOutId === playerId) {
        endTimes.push(subAction.matchTimeSeconds);
      }
    }
  }
  const lastAction = actions.find((a) => a.lastAction);
  if (!lastAction) return 0;
  if (startTimes.length > endTimes.length) {
    endTimes.push(lastAction.matchTimeSeconds);
  }
  let timeOnPitch = 0;
  startTimes.forEach((startTime, index) => {
    timeOnPitch += endTimes[index] ? endTimes[index] - startTime : 0;
  });
  return timeOnPitch;
};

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
      const match = await WkMatches.findOne({ matchId: 3221 });

      const result = await timeFunctionMultipleAsync(
        processMatchWkDataFast,
        match
      );
      console.log(result.functionReturn.length, result.avgTime);
      for (const player of result.functionReturn) {
        console.log(
          match.matchId,
          player.matchesStats.find((m) => m.matchId === match.matchId)
        );
      }
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();

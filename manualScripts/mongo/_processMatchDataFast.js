const { LOCAL_MONGO_URI } = require("../connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const WkMatchPlayers = require("../../models/wk/wkMatchPlayers");
const WkPlayers = require("../../models/wk/wkPlayers");
const WkActions = require("../../models/wk/wkActions");
const WkMatches = require("../../models/wk/wkMatches");

const getPlayerMatchTime = ({ player, actions }) => {
  const startTimes = ["A", "D"].includes(player.position) ? [0] : [];
  const endTimes = [];
  const subActions = actions.filter(
    (a) => a.playerInId === player.playerId || a.playerOutId === player.playerId
  );

  for (const subAction of subActions) {
    if (subAction.playerInId === player.playerId) {
      startTimes.push(subAction.time * 60 + subAction.second);
    } else {
      if (subAction.playerOutId === player.playerId) {
        endTimes.push(subAction.time * 60 + subAction.second);
      }
    }
  }
  const lastAction = actions.length ? actions[actions.length - 1] : null;

  if (!lastAction) return null;
  if (startTimes.length > endTimes.length) {
    endTimes.push(lastAction.time * 60 + lastAction.second);
  }
  let timeOnPitch = 0;
  startTimes.forEach((startTime, index) => {
    timeOnPitch += endTimes[index] ? endTimes[index] - startTime : 0;
  });

  return timeOnPitch;
};

const processMatchWkDataFast = async ({ match }) => {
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
  const timeOnPitch = await getPlayerMatchTime({
    player: matchPlayer,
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

(async function example() {
  try {
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const matches = await WkMatches.find({ competitionId: 156 }).limit(1);
      for (const match of matches) {
        const players = await processMatchWkDataFast({ match });
        for (const player of players) {
          console.log(
            match.matchId,
            player.playerName,
            player.matchesStats.find((m) => m.matchId === match.matchId).goals,
            player.matchesStats.find((m) => m.matchId === match.matchId)
              .timeOnPitch
          );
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

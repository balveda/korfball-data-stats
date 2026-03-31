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
    player.matchesStats = player.matchesStats.filter(
      (s) => s.competitionId !== competitionId
    );
  }
  for (const player of players) {
    const matchPlayer = matchPlayers.find(
      (p) => p.playerId === player.playerId
    );
    const matchStats = getWkPlayerMatchStatsFast({
      matchPlayer,
      actions,
      matchId,
      teamId: matchPlayer.teamId,
      competitionId,
      seniorInternationalMatch,
    });
    player.matchesStats = [
      ...player.matchesStats.filter((s) => s.matchId !== matchId),
      matchStats,
    ];
  }
  return players;
};

const getWkPlayerMatchStatsFast = ({
  matchPlayer,
  actions,
  matchId,
  teamId,
  competitionId,
  seniorInternationalMatch,
}) => {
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
  const timeOnPitch = getPlayerMatchTime({
    player: matchPlayer,
    actions,
  });
  return {
    goals,
    subbedIn,
    subbedOut,
    timeOnPitch,
    playerId,
    matchId,
    teamId,
    competitionId,
    seniorInternationalMatch,
  };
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

const getTimeNow = () => {
  const currentDate = new Date();
  const minutes = currentDate.getMinutes();
  const seconds = currentDate.getSeconds();
  return `time: ${minutes}:${seconds}`;
};

(async function example() {
  try {
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      console.log("start by player", getTimeNow());
      const competitionId = 156;
      const competitionPlayersIds = await WkMatchPlayers.find({
        competitionId,
      }).distinct("playerId");
      const allWkPlayers = await WkPlayers.find({
        playerId: { $in: competitionPlayersIds },
      });
      const startingMatchStats = [];
      for (const wkPlayer of allWkPlayers) {
        startingMatchStats.push(
          ...wkPlayer.matchesStats.filter(
            (m) => m.competitionId !== competitionId
          )
        );
      }
      console.log("startingMatchStats", startingMatchStats.length);
      const competitionActions = await WkActions.find({ competitionId });
      console.log(competitionActions.length);
      const playersMatchesStats = [];
      for (const playerId of competitionPlayersIds) {
        const playerMatchPlayers = await WkMatchPlayers.find({
          competitionId: competitionId,
          playerId,
        });
        const wkPlayer = allWkPlayers.find((p) => p.playerId === playerId);
        let matchesStats = wkPlayer.matchesStats.filter(
          (m) => m.competitionId !== competitionId
        );

        for (const matchPlayer of playerMatchPlayers) {
          const { matchId, seniorInternationalMatch, teamId } = matchPlayer;
          const matchActions = competitionActions.filter(
            (a) => a.matchId === matchId
          );
          const matchStats = getWkPlayerMatchStatsFast({
            matchPlayer,
            actions: matchActions,
            matchId,
            teamId,
            competitionId,
            seniorInternationalMatch,
          });

          matchesStats = [...matchesStats, matchStats];
        }
        playersMatchesStats.push(...matchesStats);
      }
      console.log(
        "playersMatchesStats competition",
        playersMatchesStats.filter((m) => m.competitionId === competitionId)
          .length
      );
      console.log("playersMatchesStats", playersMatchesStats.length);
      console.log("end by player", getTimeNow());
      console.log("start by player", getTimeNow());
      const matches = await WkMatches.find({ competitionId: 156 });
      const allMatchesStats = [];
      for (const match of matches) {
        const players = await processMatchWkDataFast({ match });
        for (const player of players) {
          allMatchesStats.push(...player.matchesStats);
        }
      }
      console.log(
        "allMatchesStats comp",
        allMatchesStats.filter((m) => m.competitionId === competitionId).length
      );
      console.log("allMatchesStats", allMatchesStats.length);
      console.log("end by match", getTimeNow());
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();

const fs = require("fs");
const yesno = require("yesno");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
// eslint-disable-next-line no-unused-vars
const colors = require("colors");

const baseExceptions = ["users", "import-statuses", "contact-messages"];

const getUniqueStrings = (arr) => {
  const uniqueSet = new Set();
  const uniqueArray = [];

  for (const string of arr) {
    if (!uniqueSet.has(string)) {
      uniqueSet.add(string);
      uniqueArray.push(string);
    }
  }
  return uniqueArray;
};

const addSpaceBeforeCapital = (str) => {
  const firstChar = str.charAt(0).toUpperCase();
  const remainingChars = str.slice(1);
  return firstChar + remainingChars.replace(/([A-Z])/g, " $1");
};

const getUniqueFolderPath = (folderPath) => {
  let folderName = `${folderPath}`;
  let index = 1;
  while (fs.existsSync(folderName)) {
    folderName = `${folderPath}_${index}`;
    index++;
  }
  return folderName;
};

const getFolderPathForDumpFromLocal = ({ prefix }) => {
  const date = new Date();
  const day = date.getDate();
  const month = date.getMonth() + 1; // Months are zero indexed
  const year = date.getFullYear().toString().slice(-2); // Get the last two digits of the year
  return `E:/data/dump/${prefix}${day}${month}${year}`;
};

const handleConfirmation = async ({ question, cancelledMessage }) => {
  const ok = await yesno({
    question,
    defaultValue: null,
  });
  if (!ok) {
    console.log(cancelledMessage ? cancelledMessage : "Operation cancelled");
  }
  return ok;
};

const compareArrays = (arr1, arr2) => {
  const arr1Diff = arr1.filter((element) => !arr2.includes(element));
  const arr2Diff = arr2.filter((element) => !arr1.includes(element));
  return arr1Diff.length === 0 && arr2Diff.length === 0;
};

const compareArraysItems = (arr1, arr2) => {
  if (arr1.length !== arr2.length) return false;
  arr1.forEach((a, i) => {
    if (a !== arr2[i]) return false;
  });
  return true;
};

const getExceptions = ({ args }) => {
  const parameter = args[3];
  const arrayArgument = parameter
    ? parameter.trim().toLowerCase().split("/")
    : null;
  return parameter &&
    typeof parameter === "string" &&
    parameter.toLowerCase() === "noexceptions"
    ? []
    : Array.isArray(arrayArgument)
    ? getUniqueStrings([...arrayArgument, ...baseExceptions])
    : baseExceptions;
};

const getAttackPlayerIds = ({ currentDivisions, action }) => {
  return [
    ...currentDivisions.reduce((acc, val) => {
      if (action.phase === 0) {
        acc.push(...val.firstAttack.split(",").map((p) => parseInt(p)));
      } else {
        acc.push(...val.firstDefence.split(",").map((p) => parseInt(p)));
      }

      return acc;
    }, []),
  ];
};

const getDefencePlayerIds = ({ currentDivisions, action }) => {
  return [
    ...currentDivisions.reduce((acc, val) => {
      if (action.phase === 0) {
        acc.push(...val.firstDefence.split(",").map((p) => parseInt(p)));
      } else {
        acc.push(...val.firstAttack.split(",").map((p) => parseInt(p)));
      }

      return acc;
    }, []),
  ];
};

const getPhaseFromActions = (actions) => {
  const goals = actions.reduce((acc, val) => {
    return val.goal ? acc + 1 : acc;
  }, 0);
  const phase = Number.parseInt((goals % 4) - (goals % 4) / 2);

  return phase;
};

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

const addDivisionPlayerIdsToActions = ({ actions, players, match }) => {
  const { homeTeamId, awayTeamId } = match;
  let divisions = [homeTeamId, awayTeamId].map((teamId) => {
    return {
      teamId,
      firstAttack: players
        .filter((p) => p.teamId === teamId && p.position === "A")
        .map((p) => p.playerId)
        .join(","),
      firstDefence: players
        .filter((p) => p.teamId === teamId && p.position === "D")
        .map((p) => p.playerId)
        .join(","),
    };
  });
  let currentDivisions = divisions;
  let lastActionMatchTime = 0;
  actions.map((action) => {
    action.matchTime = action.time * 60 + action.second;
    action.actionDuration =
      action.matchTime - lastActionMatchTime
        ? action.matchTime - lastActionMatchTime
        : 1;
    if (action.divisions?.length) {
      currentDivisions = action.divisions;
    } else {
      action.divisions = currentDivisions;
    }
    action.attackPlayerIds = getAttackPlayerIds({ currentDivisions, action });
    action.defencePlayerIds = getDefencePlayerIds({ currentDivisions, action });
    if (action.matchTime > lastActionMatchTime) {
      lastActionMatchTime = action.matchTime;
    }
    if (action.type === "substitution") {
      if (
        currentDivisions[0].firstAttack
          .split(",")
          .map((d) => parseInt(d))
          .includes(action.playerOutId) ||
        currentDivisions[1].firstAttack
          .split(",")
          .map((d) => parseInt(d))
          .includes(action.playerOutId)
      ) {
        action.subIntoDivision = "A";
      } else {
        action.subIntoDivision = "D";
      }

      action.divisions = JSON.parse(
        JSON.stringify([
          ...currentDivisions.map((division) => {
            if (
              division.firstAttack
                .split(",")
                .map((d) => parseInt(d))
                .includes(action.playerOutId)
            ) {
              division.firstAttack =
                `${division.firstAttack},${action.playerInId}`
                  .split(",")
                  .map((d) => parseInt(d))
                  .filter((d) => d !== action.playerOutId)
                  .join(",");
            }
            if (
              division.firstDefence
                .split(",")
                .map((d) => parseInt(d))
                .includes(action.playerOutId)
            ) {
              division.firstDefence =
                `${division.firstDefence},${action.playerInId}`
                  .split(",")
                  .map((d) => parseInt(d))
                  .filter((d) => d !== action.playerOutId)
                  .join(",");
            }
            return division;
          }),
        ])
      );
      currentDivisions = action.divisions;
      action.attackPlayerIds = getAttackPlayerIds({ currentDivisions, action });
      action.defencePlayerIds = getDefencePlayerIds({
        currentDivisions,
        action,
      });
      return action;
    }
  });

  return actions;
};

const updateMatchData = ({
  actions,
  match,
  players,
  teams,
  timeDataReceived,
}) => {
  let homeScore = 0;
  let awayScore = 0;
  let currentPhase;
  actions.map((action, index) => {
    if (timeDataReceived) {
      action.timeDataReceived = timeDataReceived;
    }
    action.actionId = index;
    if (match && action.type === "score") {
      currentPhase = Number.parseInt(
        ((homeScore + awayScore) % 4) - ((homeScore + awayScore) % 4) / 2
      );
      action.goal = 1;
      if (action.team_id === match.homeTeamId) {
        homeScore++;
        action.scoreTeam = "home";
        action.scoreDivision = currentPhase === 0 ? "homeA" : "homeD";
      } else if (match && action.team_id === match.awayTeamId) {
        awayScore++;
        action.scoreTeam = "away";
        action.scoreDivision = currentPhase === 0 ? "awayA" : "awayD";
      }
    } else {
      action.goal = 0;
    }
    if (action.team_id) {
      action.teamId = action.team_id;
    }
    if (action.player_id && !action.playerId) {
      action.playerId = action.player_id;
    }
    if (!action.player_id && action.player_name) {
      const fixPlayer = players.find(
        (p) => p.player_name === action.player_name
      );
      action.playerId = fixPlayer.playerId;
    }
    action.homeScore = homeScore;
    action.awayScore = awayScore;
    action.matchTime = action.time * 60 + action.second;
    action.timeReceived = Date.now();
    const scoreBeforeThisAction = homeScore + awayScore - action.goal;
    action.phase = Number.parseInt(
      (scoreBeforeThisAction % 4) - (scoreBeforeThisAction % 4) / 2
    );
    return action;
  });

  teams[0].score = actions.reduce((acc, val) => {
    return val.teamId === teams[0].teamId && val.goal ? acc + 1 : acc;
  }, 0);
  teams[1].score = actions.reduce((acc, val) => {
    return val.teamId === teams[1].teamId && val.goal ? acc + 1 : acc;
  }, 0);

  const phase = getPhaseFromActions(actions);

  actions.forEach((action) => {
    if (action.type === "substitution") {
      const playerOut = players.find(
        (player) => player.playerId === action.playerOutId
      );
      const playerOutDivisionLabel = playerOut.divisionLabel;
      const playerIn = players.find(
        (player) => player.playerId === action.playerInId
      );
      playerIn.divisionLabel = playerOutDivisionLabel;
      playerOut.divisionLabel = `${playerOutDivisionLabel.substring(0, 4)}Sub`;
    }
  });

  players.map((player) => {
    player.goals = actions.reduce((acc, val) => {
      return val.goal && val.playerId === player.playerId ? acc + 1 : acc;
    }, 0);
    player.currentTimeOnPitch = getPlayerMatchTime({ player, actions });
    return player;
  });

  players.sort((a, b) => {
    if (a.playerGender === b.playerGender) {
      return a.shirtInteger < b.shirtInteger ? -1 : 1;
    } else {
      return a.playerGender < b.playerGender ? -1 : 1;
    }
  });

  if (match) {
    match.homeScore = homeScore;
    match.awayScore = awayScore;
    match.phase = phase;
  }

  return {
    actions: addDivisionPlayerIdsToActions({
      actions,
      players,
      match,
    }),
    match,
    players,
    teams: teams[0].teamId === match.homeTeamId ? teams : teams.reverse(),
  };
};

module.exports = {
  handleConfirmation,
  getUniqueStrings,
  getFolderPathForDumpFromLocal,
  getUniqueFolderPath,
  compareArrays,
  compareArraysItems,
  addSpaceBeforeCapital,
  getExceptions,
  updateMatchData,
};

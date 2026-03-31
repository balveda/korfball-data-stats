const yesno = require("yesno");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
// eslint-disable-next-line no-unused-vars
const colors = require("colors");
// const { nanoid } = require("nanoid");

const {
  allDivisionKeys,
  mapDivisionKeysChangePhase,
  mapDivisionKeysChangeEnd,
  mapKlToWkPlayerUrls,
} = require("./klCommandsData");

const getISOWeekNumber = (date) => {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); // Adjust to Thursday

  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(((d - yearStart) / 86400000 + 1) / 7); // 86400000 = milliseconds in a day
  return weekNumber;
};

const checkDivisionIdsForPlayerId = (action) => {
  for (const key of allDivisionKeys) {
    if (action[key].includes(`-${action.shootingPlayerId}-`)) return key;
  }
  return "not found";
};

const checkPlayerOnPitch = (action, playerId) => {
  for (const key of allDivisionKeys) {
    if (action[key].includes(`-${playerId}-`)) return true;
  }
  return false;
};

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

const handleConfirmation = async ({ question, cancelledMessage }) => {
  const ok = await yesno({
    question,
    defaultValue: null,
  });
  if (!ok) {
    console.error(cancelledMessage ? cancelledMessage : "Operation cancelled");
  }
  return ok;
};

const compareArrays = (arr1, arr2) => {
  const arr1Diff = arr1.filter((element) => !arr2.includes(element));
  const arr2Diff = arr2.filter((element) => !arr1.includes(element));
  return arr1Diff.length === 0 && arr2Diff.length === 0;
};

const formatPlayerUrl = (playerName) => {
  return playerName
    ? playerName
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replaceAll(" ", "-")
    : null;
};

const getMatchAndTeamsFromKlLines = ({
  klLines,
  matchId,
  competitionId,
  wkMatchId,
  leagueId,
}) => {
  const setUpLine = klLines.find((l) => l.opstelling === "PLOEG");
  const matchStartLine = klLines.find(
    (l) => l.aktieomschrijving === "START WEDSTRIJD"
  );
  const homeTeam = setUpLine.speler;
  const awayTeam = setUpLine.tegenstander;
  const match = {
    wkMatchId,
    matchId,
    competitionId,
    leagueId,
    homeTeam,
    homeTeamId: formatPlayerUrl(homeTeam),
    awayTeam,
    awayTeamId: formatPlayerUrl(awayTeam),
    date: new Date(matchStartLine.absoluut),
  };
  match.startTeamId =
    matchStartLine.opstelling === "AANVAL"
      ? match.homeTeamId
      : match.awayTeamId;
  const teams = [
    {
      matchId,
      competitionId,
      teamId: match.homeTeamId,
      teamName: match.homeTeam,
      teamNameShort: match.homeTeam.slice(0, 3).toUpperCase(),
      teamNameLong: match.homeTeam,
    },
    {
      matchId,
      competitionId,
      teamId: match.awayTeamId,
      teamName: match.awayTeam,
      teamNameShort: match.awayTeam.slice(0, 3).toUpperCase(),
      teamNameLong: match.awayTeam,
    },
  ];
  return { match, teams };
};

const addDivisionIdsToActions = ({ actions, players }) => {
  let previousAction;
  let currentPhase = 0;
  return actions.map((action, index) => {
    if (index === 0) {
      const attackDivisionPlayers = createPlayersIdsArray(
        players,
        `${action.attackTeam}A`
      );
      const defenceDivisionPlayers = createPlayersIdsArray(
        players,
        `${action.defenceTeam}D`
      );
      const otherEndAttackDivisionPlayers = createPlayersIdsArray(
        players,
        otherEndDivisionLabel(`${action.attackTeam}A`)
      );
      const otherEndDefenceDivisionPlayers = createPlayersIdsArray(
        players,
        otherEndDivisionLabel(`${action.defenceTeam}D`)
      );
      action.attackDivisionId = `-${attackDivisionPlayers.join("-")}-`;
      action.defenceDivisionId = `-${defenceDivisionPlayers.join("-")}-`;
      action.otherEndAttackDivisionId = `-${otherEndAttackDivisionPlayers.join(
        "-"
      )}-`;
      action.otherEndDefenceDivisionId = `-${otherEndDefenceDivisionPlayers.join(
        "-"
      )}-`;
    } else {
      previousAction = actions[index - 1];
      const isNewAttack = action.opstelling !== previousAction.opstelling;
      if (isNewAttack) {
        currentPhase = Number.parseInt(
          ((action.homeScore + action.awayScore) % 4) -
            ((action.homeScore + action.awayScore) % 4) / 2
        );
      }
      action.phase = currentPhase;
      action.attackDivision = `${action.attackTeam}${
        currentPhase === 0 ? "A" : "D"
      }`;
      action.defenceDivision = `${action.defenceTeam}${
        currentPhase === 0 ? "D" : "A"
      }`;
      if (action.playerOutId) {
        allDivisionKeys.forEach((key) => {
          if (previousAction[key].includes(`-${action.playerOutId}-`)) {
            action[key] = `-${[
              ...previousAction[key]
                .slice(1, -1)
                .split("-")
                .map((p) => parseInt(p))
                .filter((p) => p !== action.playerOutId),
              action.playerInId,
            ]
              .sort((a, b) => (b > a ? -1 : 1))
              .join("-")}-`;
          } else {
            action[key] = previousAction[key];
          }
        });
      } else {
        if (action.attackTeam !== previousAction.attackTeam) {
          if (action.phase !== previousAction.phase) {
            mapDivisionKeysChangePhase.forEach((keyObject) => {
              action[keyObject.current] = previousAction[keyObject.previous];
            });
          } else {
            mapDivisionKeysChangeEnd.forEach((keyObject) => {
              action[keyObject.current] = previousAction[keyObject.previous];
            });
          }
        } else {
          allDivisionKeys.forEach((key) => {
            action[key] = previousAction[key];
          });
        }
      }
    }
    return action;
  });
};

const findPlayerFromPlayerName = (playerName, players) => {
  return players.find((p) => p.playerUrl === formatPlayerUrl(playerName));
};

const getPlayerTimeOnPitch = (actions, playerId) => {
  return actions
    .filter((a) => checkPlayerOnPitch(a, playerId))
    .reduce(
      (acc, val) => (val.addToMatchTime ? acc + val.addToMatchTime : acc),
      0
    );
};

const getMatchPlayersFromKlLines = ({ klLines, teams, match }) => {
  const players = [];
  const homeTeam = teams.find((t) => t.teamId === match.homeTeamId);
  const awayTeam = teams.find((t) => t.teamId === match.awayTeamId);
  const setUpLines = klLines.filter(
    (l, index) => index > 10 && l.optelveld === 0 && l.opstelling && l.speler
  );
  setUpLines.forEach((line, index) => {
    const homePlayerName = line.speler;
    const awayPlayerName = line.tegenstander;
    players.push({
      playerName: homePlayerName,
      playerUrl: formatPlayerUrl(homePlayerName),
      playerGender: [0, 1, 4, 5].includes(index) ? "female" : "male",
      teamId: homeTeam.teamId,
      divisionLabel: [0, 1, 2, 3].includes(index) ? "homeA" : "homeD",
    });
    players.push({
      playerName: awayPlayerName,
      playerUrl: formatPlayerUrl(awayPlayerName),
      playerGender: [0, 1, 4, 5].includes(index) ? "female" : "male",
      teamId: awayTeam.teamId,
      divisionLabel: [0, 1, 2, 3].includes(index) ? "awayD" : "awayA",
    });
  });

  const subLines = klLines.filter((l) =>
    [
      "GEWISSELD",
      "INGEVALLEN",
      "GROENE KAART",
      "GELE KAART",
      "RODE KAART",
    ].includes(l.aktieomschrijving)
  );
  subLines.forEach((line, index) => {
    if (line.aktieomschrijving === "INGEVALLEN") {
      const homeVsAway = line.aktnummer > 0 ? "home" : "away";
      switch (homeVsAway) {
        case "home": {
          const teamId = homeTeam.teamId;
          const playerInUrl = formatPlayerUrl(line.speler);
          const playerOutUrl = formatPlayerUrl(subLines[index - 1].speler);
          const playerOut = players.find((p) => p.playerUrl === playerOutUrl);
          if (!players.find((p) => p.playerUrl === playerInUrl)) {
            players.push({
              playerName: line.speler,
              playerUrl: playerInUrl,
              playerGender: playerOut.playerGender,
              teamId,
              divisionLabel: "homeSub",
            });
          }
          break;
        }
        case "away": {
          const teamId = awayTeam.teamId;
          const playerInUrl = formatPlayerUrl(line.tegenstander);
          const playerOutUrl = formatPlayerUrl(
            subLines[index - 1].tegenstander
          );
          const playerOut = players.find((p) => p.playerUrl === playerOutUrl);
          if (!players.find((p) => p.playerUrl === playerInUrl)) {
            players.push({
              playerName: line.tegenstander,
              playerUrl: playerInUrl,
              playerGender: playerOut.playerGender,
              teamId,
              divisionLabel: "awaySub",
            });
          }
          break;
        }
        default:
      }
    }
  });

  klLines
    .filter((l) => l.optelveld === 1 && (l.speler || l.tegenstander))
    .map((line) => {
      if (line.speler) {
        const teamId = homeTeam.teamId;
        const testPlayer = findPlayerFromPlayerName(line.speler, players);
        if (!testPlayer) {
          const testOpponent = findPlayerFromPlayerName(
            line.tegenstander,
            players
          );
          players.push({
            playerName: line.speler,
            playerUrl: formatPlayerUrl(line.speler),
            playerGender: testOpponent ? testOpponent.playerGender : "unknown",
            teamId,
            divisionLabel: "unknown",
          });
        }
      }
      if (line.tegenstander) {
        const teamId = awayTeam.teamId;
        const testPlayer = findPlayerFromPlayerName(line.tegenstander, players);
        if (!testPlayer) {
          const testOpponent = findPlayerFromPlayerName(line.speler, players);
          players.push({
            playerName: line.tegenstander,
            playerUrl: formatPlayerUrl(line.tegenstander),
            playerGender: testOpponent ? testOpponent.playerGender : "unknown",
            teamId,
            divisionLabel: "unknown",
          });
        }
      }
    });

  return { players };
};

const getReversedMatchPlayers = (players) => {
  return players.map((player) => {
    switch (player.divisionLabel) {
      case "homeA": {
        player.divisionLabel = "homeD";
        break;
      }
      case "homeD": {
        player.divisionLabel = "homeA";
        break;
      }
      case "awayA": {
        player.divisionLabel = "awayD";
        break;
      }
      case "awayD": {
        player.divisionLabel = "awayA";
        break;
      }
      default:
    }
    return player;
  });
};

const getWkMatchFromKlLines = ({
  klLines,
  competitionId,
  wkMatchId,
  leagueId,
  teams,
  competitionName,
}) => {
  // match.startTeamId
  const setUpLine = klLines.find((l) => l.opstelling === "PLOEG");
  const matchStartLine = klLines.find(
    (l) => l.aktieomschrijving === "START WEDSTRIJD"
  );
  const homeTeamName = setUpLine.speler.split("/")[0];
  const awayTeamName = setUpLine.tegenstander.split("/")[0];
  const homeTeam = teams.find((t) => t.teamName === homeTeamName);
  const awayTeam = teams.find((t) => t.teamName === awayTeamName);
  if (!homeTeam || !awayTeam) {
    throw new Error("cannot match team");
  }

  const match = {
    wkMatchId,
    matchId: wkMatchId,
    competitionId,
    competitionName,
    leagueId,
    homeTeam: homeTeam.teamName,
    homeTeamId: homeTeam.teamId,
    awayTeam: awayTeam.teamName,
    awayTeamId: awayTeam.teamId,
    date: new Date(matchStartLine.absoluut),
    gameName: `${homeTeam.teamName} - ${awayTeam.teamName}`,
    gameLength: 50,
    homeScore: klLines.reduce(
      (acc, val) => (val.doelpuntenvoor ? acc + 1 : acc),
      0
    ),
    awayScore: klLines.reduce(
      (acc, val) => (val.doelpuntentegen ? acc + 1 : acc),
      0
    ),
  };
  match.startTeamId =
    matchStartLine.opstelling === "AANVAL"
      ? match.homeTeamId
      : match.awayTeamId;

  return match;
};

const createPlayersIdsArray = (players, divisionlabel) => {
  return players
    .filter((p) => p.divisionLabel === divisionlabel)
    .map((p) => p.playerId)
    .sort((a, b) => (b > a ? -1 : 1));
};

const otherEndDivisionLabel = (divisionLabel) => {
  switch (divisionLabel) {
    case "homeA":
      return "awayA";
    case "homeD":
      return "awayD";
    case "awayD":
      return "homeD";
    case "awayA":
      return "homeA";
    default:
  }
};

const auditMatch = ({ matchPlayers, actions, match }) => {
  const matchProblems = [];
  actions.forEach((action, index) => {
    if (
      action.shootingPlayerId &&
      !action.attackDivisionId.includes(`-${action.shootingPlayerId}-`)
    ) {
      const shootingPlayer = matchPlayers.find(
        (p) => p.playerId === action.shootingPlayerId
      );
      if (!shootingPlayer) {
        console.info(action);
        throw new Error("cannot find shooting player");
      }

      const attackDivisionPlayerIds = action.attackDivisionId
        .slice(1, -1)
        .split("-")
        .map((p) => parseInt(p));
      const firstAttackPlayer = matchPlayers.find(
        (p) => p.playerId === attackDivisionPlayerIds[0]
      );
      const actionsInThisAttack = actions
        .filter((a) => a.attackIndex === action.attackIndex)
        .map((a) => a.actionType);
      const previousActionType = actions[index - 1].actionType;
      matchProblems.push({
        matchId: action.matchId,
        shotType: action.shotType,
        prevActionType: previousActionType,
        goal: action.goal ? 1 : 0,
        playerId: action.shootingPlayerId,
        sameTeams: firstAttackPlayer
          ? shootingPlayer.teamId === action.attackTeamId &&
            action.attackTeamId === firstAttackPlayer.teamId
          : null,
        teamId: action.attackTeamId,
        shootingPlayerDivisionId: checkDivisionIdsForPlayerId(
          action,
          action.shootingPlayerId
        ),
        aktienummer: action.aktienummer,
        actionsInThisAttack,
      });
    }
    if (
      action.goal &&
      action.shootingPlayerId &&
      action.attackDivisionId.includes(`-${action.shootingPlayerId}-`)
    ) {
      const shootingPlayer = matchPlayers.find(
        (p) => p.playerId === action.shootingPlayerId
      );
      if (!shootingPlayer) {
        console.info(action);
        throw new Error("cannot find shooting player goals pass");
      }
      if (action.doelpuntenvoor && shootingPlayer.teamId !== match.homeTeamId) {
        console.info(
          match.matchId,
          "home goal - shooting player from wrong team",
          action.aktienummer
        );
      }
      if (
        action.doelpuntentegen &&
        shootingPlayer.teamId !== match.awayTeamId
      ) {
        console.info(
          match.matchId,
          "away goals - shooting player from wrong team",
          action.aktienummer
        );
      }
    }
  });

  const shootingPlayerDivisionIds = matchProblems
    .map((m) => m.shootingPlayerDivisionId)
    .reduce((acc, val) => (acc.includes(val) ? acc : [...acc, val]), []);
  const shouldReverse =
    shootingPlayerDivisionIds.length === 1 &&
    shootingPlayerDivisionIds[0] === "otherEndDefenceDivisionId" &&
    matchProblems.length > actions.filter((a) => a.shootingPlayerId).length / 2;

  return { shouldReverse, matchProblems };
};

const fixShootingPlayerInWrongDivision = ({ actions }) => {
  return actions
    .map((action, index) => {
      if (
        index > 0 &&
        action.shootingPlayerId &&
        action.otherEndDefenceDivisionId.includes(
          `-${action.shootingPlayerId}-`
        )
      ) {
        mapDivisionKeysChangeEnd.forEach((keyObject) => {
          action[keyObject.current] = actions[index - 1][keyObject.previous];
        });
        action.fixed = true;
      }
      return action;
    })
    .filter((action) => action.fixed);
};

const compareDates = (dateString1, dateString2) => {
  const date1 = new Date(dateString1);
  const date2 = new Date(dateString2);
  const formattedDate1 = date1.toISOString().split("T")[0];
  const formattedDate2 = date2.toISOString().split("T")[0];
  return formattedDate1 === formattedDate2;
};

const mapKlPlayersToWkPlayers = (players) => {
  return players.map((player) => {
    const mappedPlayer = mapKlToWkPlayerUrls.find(
      (p) => p.klPlayerUrl === player.playerUrl
    );
    if (mappedPlayer) {
      player.playerUrl = mappedPlayer.wkPlayerUrl;
    }

    return player;
  });
};

const formatAndMapKlPlayerNameToPlayerUrl = (playerName) => {
  const playerUrl = formatPlayerUrl(playerName);
  const mappedPlayer = mapKlToWkPlayerUrls.find(
    (p) => p.klPlayerUrl === playerUrl
  );
  if (mappedPlayer) {
    return mappedPlayer.wkPlayerUrl;
  } else {
    return playerUrl;
  }
};

const cleanKlLines = (klLines) => {
  const matchStartLine = klLines.find(
    (l) => l.aktieomschrijving === "START WEDSTRIJD"
  );
  const matchStartDateTime = new Date(matchStartLine.absoluut);
  return klLines.map((line) => {
    if (line.speler) {
      if (line.speler === "COACH" || line.speler === "ANDER") {
        line.speler = "";
      } else {
        line.speler = line.speler.trim();
      }
    }
    if (line.tegenstander) {
      if (line.tegenstander === "COACH" || line.tegenstander === "ANDER") {
        line.tegenstander = "";
      } else {
        line.tegenstander = line.tegenstander.trim();
      }
    }
    if (line.aktieomschrijving) {
      line.aktieomschrijving = line.aktieomschrijving.trim();
    }
    if (line.opstelling) {
      line.opstelling = line.opstelling.trim();
    }
    if (line.absoluut) {
      const actionDateTime = new Date(line.absoluut);
      line.elapsedSeconds =
        (matchStartDateTime.getTime() - actionDateTime.getTime()) / 1000;
    }
    return line;
  });
};

module.exports = {
  handleConfirmation,
  getUniqueStrings,
  compareArrays,
  addSpaceBeforeCapital,
  getMatchPlayersFromKlLines,
  getMatchAndTeamsFromKlLines,
  getWkMatchFromKlLines,
  getISOWeekNumber,
  formatPlayerUrl,
  createPlayersIdsArray,
  otherEndDivisionLabel,
  getReversedMatchPlayers,
  addDivisionIdsToActions,
  auditMatch,
  compareDates,
  mapKlPlayersToWkPlayers,
  formatAndMapKlPlayerNameToPlayerUrl,
  fixShootingPlayerInWrongDivision,
  cleanKlLines,
  getPlayerTimeOnPitch,
};

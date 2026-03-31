import { getPlayerMatchTime } from "./commentaryHelperFunctions";

import {
  createOrdinal,
  labelFormats,
  formatPlayerPitchTime,
} from "./formatText";

export const getPlayersForActionRow = ({
  action,
  actions,
  players,
  match,
  teams,
}) => {
  if (!action) return {};
  const subInPlayer = players.find((p) => p.playerId === action.playerInId);
  const subOutPlayer = players.find((p) => p.playerId === action.playerOutId);
  let scoringPlayer;
  if (action.type === "score") {
    scoringPlayer = players.find((p) => p.playerId === action.playerId);
  }
  let cardPlayer;
  if (action.type === "card") {
    cardPlayer = players.find((p) => p.playerId === action.playerId);
  }
  if (action.type === "substitution") {
    if (subInPlayer) {
      subInPlayer.data = createDataForFactoids({
        actions,
        action,
        players,
        match,
        teams,
        player: subInPlayer,
        playerType: "subIn",
      });
    }

    if (subOutPlayer) {
      subOutPlayer.data = createDataForFactoids({
        actions,
        action,
        players,
        match,
        teams,
        player: subOutPlayer,
        playerType: "subOut",
      });
    }
  }
  if (scoringPlayer) {
    scoringPlayer.data = createDataForFactoids({
      actions,
      action,
      players,
      match,
      teams,
      player: scoringPlayer,
      playerType: "scoring",
    });
  }

  return {
    scoringPlayer,
    cardPlayer,
    subInPlayer,
    subOutPlayer,
  };
};

const getActionScoreValues = ({ action, actions, match, teams }) => {
  const { homeTeamId, awayTeamId } = match;
  const currentDifference = actions.reduce(
    (acc, val) =>
      val.type === "score"
        ? val.teamId === homeTeamId
          ? acc + 1
          : acc - 1
        : acc,
    0
  );
  const actionsAtThisScoreDifference = [];
  const actionsWhenTeamTakesLead = [];
  let actionDifference = 0;
  let biggestLead = 0;

  actions.map((action) => {
    if (action.type === "score") {
      const previousActionDifference = actionDifference;
      if (previousActionDifference === 0) {
        actionsWhenTeamTakesLead.push(action);
      }
      actionDifference =
        action.teamId === homeTeamId
          ? actionDifference + 1
          : actionDifference - 1;

      action.actionDifference = actionDifference;
      if (Math.abs(actionDifference) > Math.abs(biggestLead)) {
        biggestLead = actionDifference;
      }
      if (currentDifference === actionDifference) {
        actionsAtThisScoreDifference.push(action);
      }
    }
    return action;
  });

  const formerLeadingTeam =
    action.type === "score" &&
    currentDifference === 0 &&
    actionsAtThisScoreDifference.length > 1
      ? action.teamId === match.homeTeamId
        ? teams.find((t) => t.teamId === awayTeamId)
        : teams.find((t) => t.teamId === homeTeamId)
      : null;

  const formerLeadingTime = formerLeadingTeam
    ? action.matchTimeSeconds -
      actionsAtThisScoreDifference[actionsAtThisScoreDifference.length - 2]
        .matchTimeSeconds
    : null;

  const leadingTeam =
    currentDifference === 0
      ? null
      : currentDifference > 0
      ? teams.find((t) => t.teamId === homeTeamId)
      : teams.find((t) => t.teamId === awayTeamId);

  const nonScoringTeam =
    action.type === "score"
      ? teams.find((t) => t.teamId !== action.teamId)
      : null;

  const leadingTime =
    leadingTeam && actionsWhenTeamTakesLead.length > 0
      ? action.matchTimeSeconds -
        actionsWhenTeamTakesLead[actionsWhenTeamTakesLead.length - 1]
          .matchTimeSeconds
      : null;

  const nonScoringTime = nonScoringTeam
    ? action.matchTimeSeconds -
      actions.reduce(
        (acc, val) =>
          val.type === "score" && val.teamId === nonScoringTeam.teamId
            ? val.matchTimeSeconds
            : acc,
        0
      )
    : null;

  const goalsScoredInARowObject = actions
    .filter((a) => a.type === "score")
    .reduce(
      (acc, val) =>
        acc.teamId === val.teamId
          ? { teamId: val.teamId, goals: acc.goals + 1 }
          : { teamId: val.teamId, goals: 1 },
      {}
    );
  const currentScoreArray = [
    actions.reduce(
      (acc, val) =>
        val.teamId === teams[0].teamId && val.type === "score" ? acc + 1 : acc,
      0
    ),
    actions.reduce(
      (acc, val) =>
        val.teamId === teams[1].teamId && val.type === "score" ? acc + 1 : acc,
      0
    ),
  ];
  return {
    currentScoreArray,
    goalsScoredInARow: goalsScoredInARowObject.goals,
    formerLeadingTeam,
    formerLeadingTime,
    currentDifference: Math.abs(currentDifference),
    timesTheScoreDifferenceWasThis: actionsAtThisScoreDifference.length,
    leadingTeam,
    leadingTime,
    nonScoringTime,
    biggestLeadTeam:
      biggestLead === 0
        ? null
        : biggestLead < 0
        ? teams.find((t) => t.teamId === homeTeamId)
        : teams.find((t) => t.teamId === awayTeamId),
    biggestLead: Math.abs(biggestLead),
  };
};

const getActionPlayerValues = ({ players, player, actions }) => {
  const playersWithGoals = [];
  players.forEach((p) => {
    const goals = actions.reduce(
      (acc, val) =>
        val.type === "score" && val.playerId === p.playerId ? acc + 1 : acc,
      0
    );
    playersWithGoals.push({ ...p, goals });
  });
  const topScore = playersWithGoals.reduce(
    (acc, val) => (val.goals > acc ? val.goals : acc),
    0
  );
  const topScorePlayerIds = playersWithGoals
    .filter((p) => p.goals === topScore)
    .map((p) => p.playerId);
  return {
    isTopScorer: topScorePlayerIds.includes(player.playerId),
    isJointTopScorer:
      topScorePlayerIds.includes(player.playerId) &&
      topScorePlayerIds.length > 1,
  };
};

export const getFactoids = ({
  actions: allActions,
  action,
  players,
  teams,
  match,
}) => {
  const actions = allActions.filter(
    (a) => a.wkActionIndex <= action.wkActionIndex
  );
  const { scoringPlayer, cardPlayer, subInPlayer, subOutPlayer } =
    getPlayersForActionRow({ action, actions, players, teams, match });
  const playerObjects = [
    scoringPlayer,
    cardPlayer,
    subInPlayer,
    subOutPlayer,
  ].filter((p) => p);

  const factoids = [];
  playerObjects.forEach((player) => {
    const baseArguments = {
      players,
      teams,
      player,
      action,
      ...player.data,
    };
    factoidObjects
      .filter((factoidObject) => factoidObject.show(baseArguments))
      .forEach((factoidObject) => {
        const { factoidId, factoidType, showInline, label } = factoidObject;
        const { data } = player;
        if (data) {
          const { playerType, wkActionIndex } = data;
          const text = factoidObject.getText(baseArguments);
          const team = factoidObject.getTeam
            ? factoidObject.getTeam(baseArguments)
            : null;
          factoids.push({
            factoidId,
            factoidType,
            playerType: factoidType === "player" ? playerType : null,
            data,
            wkActionIndex,
            text,
            showInline,
            team,
            player: factoidType === "player" ? player : null,
            label,
            teams,
          });
        }
      });
  });
  return factoids.sort((a, b) => (b.factoidType > a.factoidType ? 1 : -1));
};

const factoidObjects = [
  {
    factoidId: "timeTheScoreDifferenceWasThis",
    getTeam: ({ leadingTeam }) => leadingTeam,
    factoidType: "match",
    getText: ({ currentDifference, timesTheScoreDifferenceWasThis }) => {
      const text =
        currentDifference === 0
          ? `Score has been level ${timesTheScoreDifferenceWasThis}${
              timesTheScoreDifferenceWasThis === 1 ? ` time` : ` times`
            }`
          : `${timesTheScoreDifferenceWasThis}${
              timesTheScoreDifferenceWasThis === 1 ? ` time` : ` times`
            } has led by ${Math.abs(currentDifference)}`;
      return text;
    },
    show: ({ timesTheScoreDifferenceWasThis, currentDifference }) => {
      return (
        Math.abs(currentDifference) < 3 && timesTheScoreDifferenceWasThis > 3
      );
    },
  },
  {
    factoidId: "goalsScoredInARow",
    factoidType: "match",
    getText: ({ goalsScoredInARow }) => {
      let text = `have scored ${goalsScoredInARow} goals in a row`;
      return text;
    },
    getTeam: ({ player, teams }) =>
      teams.find((t) => t.teamId === player?.teamId),
    show: ({ goalsScoredInARow }) => {
      return goalsScoredInARow > 2;
    },
  },
  {
    factoidId: "leadingTeam",
    getTeam: ({ leadingTeam }) => leadingTeam,
    factoidType: "match",
    getText: ({ leadingTime }) => {
      let text = `have been in the lead for ${formatPlayerPitchTime(
        leadingTime
      )}`;

      return text;
    },
    show: ({ action, leadingTeam, leadingTime }) => {
      return action.type === "score" && leadingTeam && leadingTime;
    },
  },
  {
    factoidId: "formerLeadingTime",
    getTeam: ({ formerLeadingTeam }) => formerLeadingTeam,
    factoidType: "match",
    getText: ({ formerLeadingTime }) => {
      const text = formerLeadingTime
        ? `led for ${formatPlayerPitchTime(formerLeadingTime)}`
        : null;
      return text;
    },
    show: ({ currentDifference, formerLeadingTeam, formerLeadingTime }) => {
      return (
        currentDifference === 0 && formerLeadingTeam && formerLeadingTime > 0
      );
    },
  },
  {
    factoidId: "currentScore",
    factoidType: "score",
    showInline: true,
    getText: ({ currentScoreArray }) => {
      const text = `${[currentScoreArray[0]]} - ${[currentScoreArray[1]]}`;
      return text;
    },
    show: ({ currentScoreArray }) => {
      return currentScoreArray?.length > 0;
    },
  },
  {
    factoidId: "biggestLeadOfTheGame",
    getTeam: ({ player, teams }) =>
      teams.find((t) => t.teamId === player?.teamId),
    factoidType: "match",
    getText: ({ biggestLead }) => {
      const text = `lead by ${biggestLead} - biggest lead of match`;
      return text;
    },
    show: ({ biggestLead, currentDifference }) => {
      return Math.abs(currentDifference) === biggestLead && biggestLead > 1;
    },
  },
  {
    factoidId: "playerGoals",
    showInline: true,
    factoidType: "player",
    getText: ({ action, player }) => {
      switch (action.type) {
        case "score": {
          return `${createOrdinal(player.goals)} goal`;
        }
        case "substitution": {
          return "";
        }
        default: {
          return "";
        }
      }
    },
    show: ({ playerType }) => {
      return playerType === "scoring";
    },
  },
  {
    factoidId: "topScorer",
    showInline: true,
    factoidType: "player",
    getText: ({ action, isJointTopScorer, isTopScorer }) => {
      switch (action.type) {
        case "score": {
          return isJointTopScorer
            ? `JOINT TOP SCORER`
            : isTopScorer
            ? `TOP SCORER`
            : ``;
        }
        default: {
          return "";
        }
      }
    },
    show: ({ isJointTopScorer, isTopScorer }) => {
      return isJointTopScorer || isTopScorer;
    },
  },
  {
    factoidId: "timeOnPitch",
    label: "Pitch time",
    showInline: false,
    factoidType: "player",
    getText: ({ action, currentTimeOnPitch }) => {
      switch (action.type) {
        case "score": {
          return ``;
        }
        case "substitution": {
          return `${formatPlayerPitchTime(currentTimeOnPitch)}`;
        }
        default: {
          return "";
        }
      }
    },
    show: () => {
      return false;
    },
  },
  {
    factoidId: "timeOnPitchAndRatioOfFullMatchPlayed",
    label: "Pitch time",
    showInline: false,
    factoidType: "player",
    getText: ({ action, matchTimeSeconds, currentTimeOnPitch }) => {
      switch (action.type) {
        case "score": {
          return null;
        }
        case "substitution": {
          return matchTimeSeconds
            ? `${formatPlayerPitchTime(
                currentTimeOnPitch
              )} (${labelFormats.percentage0(
                currentTimeOnPitch / matchTimeSeconds
              )})`
            : null;
        }
        default: {
          return null;
        }
      }
    },
    show: ({ playerType, matchTimeSeconds, currentTimeOnPitch }) => {
      return (
        ["subIn", "subOut"].includes(playerType) &&
        matchTimeSeconds > 0 &&
        currentTimeOnPitch > 0 &&
        matchTimeSeconds !== currentTimeOnPitch
      );
    },
  },
  {
    factoidId: "subbedInToAnotherDivision",
    label: "⇒ into another division",
    showInline: true,
    factoidType: "player",
    getText: ({ playerPositions, action }) => {
      switch (action.type) {
        case "score": {
          return null;
        }
        case "substitution": {
          if (playerPositions?.length > 1) {
            return `1${playerPositions[playerPositions.length - 2]} ↣ 1${
              playerPositions[playerPositions.length - 1]
            }${
              playerPositions.length > 2
                ? ` x ${playerPositions.length - 1}`
                : ""
            }`;
          } else {
            return null;
          }
        }
        default: {
          return null;
        }
      }
    },
    show: ({ action, playerType, playerPositions }) => {
      return (
        action.type === "substitution" &&
        playerType === "subIn" &&
        playerPositions?.length > 1
      );
    },
  },
  {
    factoidId: "leavingDivision",
    label: "Leaving division",
    showInline: true,
    factoidType: "player",
    getText: ({ action }) => {
      return action.subIntoDivision ? `1${action.subIntoDivision}` : null;
    },
    show: ({ action, playerType, playerPositions }) => {
      if (!playerPositions) {
        return action.type === "substitution" && playerType === "subOut";
      } else {
        return (
          action.type === "substitution" &&
          playerType === "subOut" &&
          playerPositions.length < 2
        );
      }
    },
  },
  {
    factoidId: "teamSubCount",
    getTeam: ({ player, teams }) =>
      teams.find((t) => t.teamId === player?.teamId),
    showInline: false,
    factoidType: "match",
    getText: ({ teamSubCount }) => {
      return teamSubCount
        ? `${createOrdinal(teamSubCount)} Substitution`
        : null;
    },
    show: ({ action, playerType }) => {
      return action.type === "substitution" && playerType === "subIn";
    },
  },
  {
    factoidId: "teamNotScoredPeriod",
    getTeam: ({ player, teams }) =>
      teams.find((t) => t.teamId !== player?.teamId),
    showInline: false,
    factoidType: "match",
    getText: ({ nonScoringTime }) => {
      return nonScoringTime
        ? `${formatPlayerPitchTime(nonScoringTime)} since last goal`
        : null;
    },
    show: ({ action, playerType, nonScoringTime }) => {
      return (
        action.type === "score" &&
        playerType === "scoring" &&
        nonScoringTime > 120
      );
    },
  },
];

const createDataForFactoids = ({
  player,
  actions,
  action,
  players,
  match,
  teams,
  playerType,
}) => {
  const data = {
    action,
    playerType,
    wkActionIndex: action.wkActionIndex,
    type: action.type,
    matchTimeSeconds: action.matchTimeSeconds,
  };
  switch (action.type) {
    case "score": {
      data.goals = actions.reduce(
        (acc, val) =>
          val.type === "score" && val.playerId === player.playerId
            ? acc + 1
            : acc,
        0
      );
      data.currentTimeOnPitch = getPlayerMatchTime({ player, actions });
      const divisionGoals = actions.reduce(
        (acc, val) =>
          val.type === "score" &&
          val.teamId === action.teamId &&
          val.phase === action.phase
            ? acc + 1
            : acc,
        0
      );
      data.playerDivisionGoals = actions.reduce(
        (acc, val) =>
          val.type === "score" &&
          val.playerId === action.playerId &&
          val.phase === action.phase
            ? acc + 1
            : acc,
        0
      );
      data.ratioOfDivisionGoals = divisionGoals
        ? data.playerDivisionGoals / divisionGoals
        : null;
      data.ratioOfMatchOnPitch = action.matchTimeSeconds
        ? data.currentTimeOnPitch / action.matchTimeSeconds
        : null;
      const playerValues = getActionPlayerValues({
        players,
        player,
        actions,
      });
      if (playerValues) {
        Object.assign(data, playerValues);
      }
      const scoreValues = getActionScoreValues({
        action,
        actions,
        match,
        teams,
      });
      if (scoreValues) {
        Object.assign(data, scoreValues);
      }
      break;
    }
    case "substitution": {
      data.substitutionTeamId = action.substitutionTeamId;
      data.currentTimeOnPitch = getPlayerMatchTime({ player, actions });
      data.ratioOfMatchOnPitch = data.matchTimeSeconds
        ? data.currentTimeOnPitch / action.matchTimeSeconds
        : null;
      data.playerPositions = [];
      if (["A", "D"].includes(player.position)) {
        data.playerPositions.push(player.position);
      }
      actions
        .filter((a) => a.playerInId === player.playerId)
        .forEach((action) => {
          data.playerPositions.push(action.subIntoDivision);
        });
      data.teamSubCount = actions.reduce(
        (acc, val) =>
          val.type === "substitution" &&
          val.substitutionTeamId === action.substitutionTeamId
            ? acc + 1
            : acc,
        0
      );
      break;
    }
    case "card": {
      break;
    }
    default:
  }
  return data;
};

export const createMatchPeriodObjectsFromActions = ({
  lastAction,
  actions,
  match,
}) => {
  if (!lastAction || !match) {
    return [];
  }
  const currentPeriod = lastAction.matchPeriod;
  const matchPeriodType = match.matchPeriods === 4 ? "Quarter" : "Half";
  return actions
    .reduce(
      (acc, val) =>
        acc.includes(val.matchPeriod) ? acc : [...acc, val.matchPeriod],
      []
    )
    .sort((a, b) => (b > a ? -1 : 1))
    .filter((p) => p <= currentPeriod)
    .map((matchPeriod) => {
      return {
        matchPeriodId: matchPeriod,
        tabId: `${matchPeriodType.charAt(0).toUpperCase()}${matchPeriod}`,
        id: `${matchPeriodType.charAt(0).toUpperCase()}${matchPeriod}`,
        periodStartTime: (matchPeriod - 1) * lastAction.periodDuration,
        periodEndTime:
          matchPeriod >= match.matchPeriods - 1
            ? Infinity
            : matchPeriod * lastAction.periodDuration,
        shortLabel: `${matchPeriodType.charAt(0).toUpperCase()}${matchPeriod}`,
        showNotificationHeader: false,
        showNotificationScoreboard: true,
        showPeriodResults: true,
        showMatchPeriodElement: true,
      };
    });
};

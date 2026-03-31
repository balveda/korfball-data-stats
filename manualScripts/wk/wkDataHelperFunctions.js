const {
  allDivisionKeys,
  mapDivisionKeysChangePhase,
} = require("./wkCommandsData");

const checkActionDivisionsForPlayerId = (action, playerId) => {
  for (const key of allDivisionKeys) {
    if (action[key].includes(`-${playerId}-`)) return key;
  }
  return null;
};

const addDivisionIdsToActions = ({ actions, players, match }) => {
  const { homeTeamId, awayTeamId } = match;
  return actions.map((action) => {
    if (action.wkActionIndex === 0) {
      action.phase = 0;
      action.homeAttackDivisionId = `-${players
        .filter((p) => p.teamId === homeTeamId && p.position === "A")
        .map((p) => p.playerId)
        .sort((a, b) => (b > a ? -1 : 1))
        .join("-")}-`;
      action.homeDefenceDivisionId = `-${players
        .filter((p) => p.teamId === homeTeamId && p.position === "D")
        .map((p) => p.playerId)
        .sort((a, b) => (b > a ? -1 : 1))
        .join("-")}-`;
      action.awayAttackDivisionId = `-${players
        .filter((p) => p.teamId === awayTeamId && p.position === "A")
        .map((p) => p.playerId)
        .sort((a, b) => (b > a ? -1 : 1))
        .join("-")}-`;
      action.awayDefenceDivisionId = `-${players
        .filter((p) => p.teamId === awayTeamId && p.position === "D")
        .map((p) => p.playerId)
        .sort((a, b) => (b > a ? -1 : 1))
        .join("-")}-`;
    } else {
      const totalScore = action.totalScore - (action.goal ? 1 : -1);
      action.phase = Number.parseInt((totalScore % 4) - (totalScore % 4) / 2);
    }
    if (action.wkActionIndex > 0) {
      if (action.phase === actions[action.wkActionIndex - 1].phase) {
        allDivisionKeys.forEach((key) => {
          action[key] = actions[action.wkActionIndex - 1][key];
        });
      } else {
        mapDivisionKeysChangePhase.forEach((keyObject) => {
          action[keyObject.current] =
            actions[action.wkActionIndex - 1][keyObject.previous];
        });
      }
    }
    if (action.type === "substitution") {
      const divisionKey = checkActionDivisionsForPlayerId(
        action,
        action.playerOutId
      );
      if (divisionKey) {
        action[divisionKey] = `-${[
          ...action[divisionKey]
            .slice(1, -1)
            .split("-")
            .map((p) => parseInt(p))
            .filter((p) => p !== action.playerOutId),
          action.playerInId,
        ]
          .sort((a, b) => (b > a ? -1 : 1))
          .join("-")}-`;
      }
    }
    return action;
  });
};

function sumArrayObjects(array, excludeKeys = []) {
  return array.reduce((sums, obj) => {
    for (const key in obj) {
      if (
        Object.prototype.hasOwnProperty.call(obj, key) &&
        !excludeKeys.includes(key)
      ) {
        // eslint-disable-next-line no-prototype-builtins
        if (sums.hasOwnProperty(key)) {
          sums[key] += obj[key];
        } else {
          sums[key] = obj[key];
        }
      }
    }
    return sums;
  }, {});
}

module.exports = { addDivisionIdsToActions, sumArrayObjects };

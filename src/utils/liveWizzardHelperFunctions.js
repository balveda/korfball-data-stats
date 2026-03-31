const isOdd = (num) => {
  return num % 2;
};

export const getPeriodStartTeamId = ({
  matchPeriod,
  match,
  actions,
  action,
}) => {
  if (action.clockStatus === "goldenGoalPending") {
    return match.homeTeamId;
  }
  const goldenGoalSetUp = actions.find((a) => a.goldenGoal);
  switch (match.matchPeriods) {
    case 4:
      if (goldenGoalSetUp) {
        switch (action.matchPeriod) {
          case 5:
            return goldenGoalSetUp.goldenGoalStartTeamId;
          case 6:
            return match.homeTeamId === goldenGoalSetUp.goldenGoalStartTeamId
              ? match.awayTeamId
              : match.homeTeamId;
          default:
            return match.homeTeamId;
        }
      } else {
        switch (matchPeriod) {
          case 1:
          case 2:
            return match.startTeamId;
          case 3:
          case 4:
            return match.homeTeamId === match.startTeamId
              ? match.awayTeamId
              : match.homeTeamId;
          default:
            return match.homeTeamId;
        }
      }
    case 2:
      switch (matchPeriod) {
        case 1:
          return match.startTeamId;
        case 2:
          return match.homeTeamId === match.startTeamId
            ? match.awayTeamId
            : match.homeTeamId;
        default:
          return match.homeTeamId;
      }
  }
};

export const getDivisionLabelsForBaseAction = ({
  baseAction,
  actions,
  match,
}) => {
  const labelsObject = {};
  labelsObject.phase = getPhaseFromActions(actions);
  const matchPeriod = actions.reduce((acc, val) => {
    return val.endOfPeriod ? acc + 1 : acc;
  }, 1);
  const numberOfChangesOfPossessionInThisAttack = [
    ...actions,
    baseAction,
  ].reduce((acc, val) => {
    if (val.attackIndex === baseAction.attackIndex && val.changeOfPossession) {
      return acc + 1;
    } else return acc;
  }, 0);
  const periodStartTeamId = getPeriodStartTeamId({
    matchPeriod,
    match,
    actions,
    action: baseAction,
  });
  const numberOfAttacksThisPeriod = [...actions, baseAction].reduce(
    (acc, val) => {
      if (val.matchPeriod === matchPeriod) {
        return val.lastActionOfAttack ? acc + 1 : acc;
      } else {
        return acc;
      }
    },
    0
  );
  if (!isOdd(numberOfAttacksThisPeriod)) {
    labelsObject.attackTeamId = periodStartTeamId;
    labelsObject.defenceTeamId = getOppositeTeam(
      labelsObject.attackTeamId,
      match
    );
    labelsObject.attackTeam =
      match.homeTeamId === labelsObject.attackTeamId ? "home" : "away";
    if (isOdd(numberOfChangesOfPossessionInThisAttack)) {
      labelsObject.possessionTeamId = labelsObject.defenceTeamId;
    } else {
      labelsObject.possessionTeamId = labelsObject.attackTeamId;
    }
  } else {
    labelsObject.attackTeamId = getOppositeTeam(periodStartTeamId, match);
    labelsObject.defenceTeamId = getOppositeTeam(
      labelsObject.attackTeamId,
      match
    );
    labelsObject.attackTeam = labelsObject.attackTeam =
      match.homeTeamId === labelsObject.attackTeamId ? "home" : "away";
    if (isOdd(numberOfChangesOfPossessionInThisAttack)) {
      labelsObject.possessionTeamId = labelsObject.defenceTeamId;
    } else {
      labelsObject.possessionTeamId = labelsObject.attackTeamId;
    }
  }
  const goldenGoalSwitchedDivisions = actions.find(
    (a) => a.goldenGoalSwitchedDivisions
  );
  if (goldenGoalSwitchedDivisions) {
    labelsObject.phase = labelsObject.phase === 1 ? 0 : 1;
  }

  if (labelsObject.attackTeam === "home") {
    labelsObject.attackDivision = labelsObject.phase === 1 ? "homeD" : "homeA";
    labelsObject.defenceDivision = labelsObject.phase === 1 ? "awayA" : "awayD";
  } else {
    labelsObject.attackDivision = labelsObject.phase === 1 ? "awayD" : "awayA";
    labelsObject.defenceDivision = labelsObject.phase === 1 ? "homeA" : "homeD";
  }

  return labelsObject;
};

const getOppositeTeam = (teamId, match) => {
  return teamId === match.homeTeamId ? match.awayTeamId : match.homeTeamId;
};

const getPhaseFromActions = (actions) => {
  const goals = actions.reduce((acc, val) => {
    return val.goal ? acc + 1 : acc;
  }, 0);
  const phase = Number.parseInt((goals % 4) - (goals % 4) / 2);

  return phase;
};

const padNumberTo2Digits = (n) => {
  const s = n.toString();
  return s.length === 1 ? "0" + s : s;
};

export const convertToMinutes = (seconds) => {
  const minutes = seconds / 60;
  const padSpace = minutes > 10 ? "" : " ";
  return `${padSpace}${Math.floor(minutes).toString()}:${padNumberTo2Digits(
    Math.floor(seconds) % 60
  )}
    `;
};

export const getScores = ({ actions }) => {
  return {
    homeScore: actions.reduce((acc, val) => {
      return val.goal && val.attackTeam === "home" ? acc + 1 : acc;
    }, 0),
    awayScore: actions.reduce((acc, val) => {
      return val.goal && val.attackTeam === "away" ? acc + 1 : acc;
    }, 0),
  };
};

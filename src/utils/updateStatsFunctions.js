const getBallOverDivision = (divisionLabel) => {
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

export const createShotsObjects = (actions) => {
  const shotTypes = ["freePass", "penalty", "open"];
  const shotsObjects = [];
  shotTypes.forEach((shotType) => {
    const shotTypeActions = actions.filter(
      (a) => a.shotType === shotType && a.shot
    );
    const shotsObject = createShotsObject(shotTypeActions);
    shotsObject.shotType = shotType;
    shotsObjects.push(shotsObject);
  });

  const totalShotsActions = actions.filter((a) => a.shot);
  const totalShotsObject = createShotsObject(totalShotsActions);
  totalShotsObject.shotType = "total";

  shotsObjects.push(totalShotsObject);
  return shotsObjects;
};

export const createEnhancedShotsObject = (actions) => {
  const shotsObject = {};
  const shotActions = actions.filter(
    (a) => a.shot && a.whistleType !== "penalty"
  );
  shotsObject.shots = shotActions.reduce((acc, val) => {
    return val.shot && val.whistleType !== "penalty" ? acc + 1 : acc;
  }, 0);
  shotsObject.goals = shotActions.reduce((acc, val) => {
    return val.goal ? acc + val.goal : acc;
  }, 0);

  shotsObject.shotGoalRatio = shotsObject.shots
    ? shotsObject.goals / shotsObject.shots
    : 0;

  const missedShotsTotal = shotActions.reduce((acc, val) => {
    return val.shot && !val.goal ? acc + 1 : acc;
  }, 0);

  shotsObject.missedShotsRetained = shotActions.reduce((acc, val) => {
    return val.shot && !val.changeOfPossession && !val.goal ? acc + 1 : acc;
  }, 0);

  shotsObject.ratioOfMissedShotsRetained = missedShotsTotal
    ? shotsObject.missedShotsRetained / missedShotsTotal
    : 0;

  const hitKorfMissedShotsTotal = shotActions.reduce((acc, val) => {
    return val.shot && val.shotOutcome === "hit" && !val.goal ? acc + 1 : acc;
  }, 0);

  shotsObject.hitKorfMissedShotsRetained = shotActions.reduce((acc, val) => {
    return val.shot &&
      !val.changeOfPossession &&
      val.shotOutcome === "hit" &&
      !val.goal
      ? acc + 1
      : acc;
  }, 0);

  shotsObject.ratioOfHitKorfMissedShotsRetained = hitKorfMissedShotsTotal
    ? shotsObject.hitKorfMissedShotsRetained / hitKorfMissedShotsTotal
    : 0;

  const missedKorfMissedShotsTotal = shotActions.reduce((acc, val) => {
    return val.shot && val.shotOutcome === "missed" && !val.goal
      ? acc + 1
      : acc;
  }, 0);

  shotsObject.missedKorfMissedShotsRetained = shotActions.reduce((acc, val) => {
    return val.shot &&
      !val.changeOfPossession &&
      val.shotOutcome === "missed" &&
      !val.goal
      ? acc + 1
      : acc;
  }, 0);

  shotsObject.ratioOfMissedKorfMissedShotsRetained = missedKorfMissedShotsTotal
    ? shotsObject.missedKorfMissedShotsRetained / missedKorfMissedShotsTotal
    : 0;

  return shotsObject;
};

export const createShotsObject = (actions) => {
  const shotsObject = {};
  const shotActions = actions.filter(
    (a) => a.shot && a.whistleType !== "penalty"
  );
  shotsObject.shots = shotActions.reduce((acc, val) => {
    return val.shot && val.whistleType !== "penalty" ? acc + 1 : acc;
  }, 0);
  shotsObject.goals = shotActions.reduce((acc, val) => {
    return val.goal ? acc + val.goal : acc;
  }, 0);

  shotsObject.retainedMissedShots = shotActions.reduce((acc, val) => {
    return val.shot && !val.changeOfPossession && !val.goal ? acc + 1 : acc;
  }, 0);

  shotsObject.nonRetainedShots = shotActions.reduce((acc, val) => {
    return val.shot && val.changeOfPossession && !val.goal ? acc + 1 : acc;
  }, 0);

  shotsObject.missedShots =
    shotsObject.retainedMissedShots + shotsObject.nonRetainedShots;

  shotsObject.shotGoalRatio = shotsObject.shots
    ? shotsObject.goals / shotsObject.shots
    : 0;

  shotsObject.ratioOfMissedShotsRetained = shotsObject.missedShots
    ? shotsObject.retainedMissedShots / shotsObject.missedShots
    : 0;
  return shotsObject;
};

export const getShotsInAttack = (actions, attackIndex) => {
  return actions.reduce((acc, val) => {
    return (val.attackIndex === attackIndex) & val.shot ? acc + 1 : acc;
  }, 0);
};

export const getDivisionsStats = ({ actions, teams }) => {
  return [
    {
      divisionLabel: "homeA",
      teamId: teams[0].teamId,
    },
    { divisionLabel: "homeD", teamId: teams[0].teamId },
    { divisionLabel: "awayA", teamId: teams[1].teamId },
    { divisionLabel: "awayD", teamId: teams[1].teamId },
  ]
    .map((division) => {
      division.divisionId = `${division.divisionLabel}_`;
      const currentAction = actions.length ? actions[actions.length - 1] : null;
      division.inPossession = currentAction
        ? [
            currentAction.attackDivision,
            currentAction.defenceDivision,
          ].includes(division.divisionLabel) &&
          currentAction.possessionTeamId === division.teamId
        : null;

      const currentAttackDivision = currentAction
        ? currentAction.actionType === "ballOver"
          ? getBallOverDivision(currentAction.attackDivision)
          : currentAction.attackDivision
        : null;

      const currentDefenceDivision = currentAction
        ? currentAction.actionType === "ballOver"
          ? getBallOverDivision(currentAction.defenceDivision)
          : currentAction.defenceDivision
        : null;

      if (currentAction && division.divisionLabel === currentAttackDivision) {
        division.divisionIndex = 1;
        division.label = "attack";
      } else if (
        currentAction &&
        division.divisionLabel === currentDefenceDivision
      ) {
        division.divisionIndex = 2;
        division.label = "defence";
      } else {
        if (currentAction) {
          if (division.teamId === currentAction.attackTeamId) {
            division.label = "defence";
          } else {
            division.label = "attack";
          }
        }

        division.divisionIndex = division.teamId === teams[0].teamId ? 3 : 4;
      }
      division.selectString = division.divisionLabel;

      const divisionAttackActions = actions.filter(
        (a) => a.attackDivision === division.divisionLabel
      );
      Object.assign(division, createShotsObject(divisionAttackActions));
      division.numberOfAttacks = divisionAttackActions.reduce((acc, val) => {
        return val.lastActionOfAttack ? acc + 1 : acc;
      }, 0);
      division.attackSuccess = division.numberOfAttacks
        ? division.goals / division.numberOfAttacks
        : 0;
      division.timeInAttack = divisionAttackActions.reduce((acc, val) => {
        return acc + val.addToMatchTime;
      }, 0);
      division.averageAttackDuration = division.numberOfAttacks
        ? division.timeInAttack / division.numberOfAttacks
        : 0;
      division.goalsPerAttack = division.numberOfAttacks
        ? division.goals / division.numberOfAttacks
        : 0;
      division.shotsPerAttack = division.numberOfAttacks
        ? division.shots / division.numberOfAttacks
        : 0;
      division.shotPercentage = division.goals
        ? division.goals / division.shots
        : 0;
      division.goalsByFemales = divisionAttackActions.reduce((acc, val) => {
        return val.goal && val.playerGender === "female" ? acc + 1 : acc;
      }, 0);
      division.percentageGoalsByFemales = division.goals
        ? division.goalsByFemales / division.goals
        : 0;

      const divisionAttacks = divisionAttackActions.filter(
        (a) => a.lastActionOfAttack
      );
      division.attacksWithNoShots = divisionAttacks.reduce((acc, val) => {
        const attackShots = getShotsInAttack(
          divisionAttackActions,
          val.attackIndex
        );
        return attackShots === 0 ? acc + 1 : acc;
      }, 0);

      return division;
    })
    .sort((a, b) => a.divisionIndex - b.divisionIndex);
};

export const getDivisionStats = ({ divisionLabel, actions, teams }) => {
  const division = { divisionLabel };
  const team = ["homeA", "homeD"].includes(divisionLabel) ? teams[0] : teams[1];
  division.teamId = team.teamId;
  const currentAction = actions.length ? actions[actions.length - 1] : null;
  division.inPossession = currentAction
    ? [currentAction.attackDivision, currentAction.defenceDivision].includes(
        division.divisionLabel
      ) && currentAction.possessionTeamId === division.teamId
    : null;
  const divisionAttackActions = actions.filter(
    (a) => a.attackDivision === division.divisionLabel
  );
  Object.assign(division, createShotsObject(divisionAttackActions));
  division.numberOfAttacks = divisionAttackActions.reduce((acc, val) => {
    return val.lastActionOfAttack ? acc + 1 : acc;
  }, 0);
  division.attackSuccess = division.numberOfAttacks
    ? division.goals / division.numberOfAttacks
    : 0;
  division.timeInAttack = divisionAttackActions.reduce((acc, val) => {
    return acc + val.addToMatchTime;
  }, 0);
  division.averageAttackDuration = division.numberOfAttacks
    ? division.timeInAttack / division.numberOfAttacks
    : 0;
  division.shotsPerAttack = division.numberOfAttacks
    ? division.shots / division.numberOfAttacks
    : 0;
  division.goalsByFemales = divisionAttackActions.reduce((acc, val) => {
    return val.goal && val.playerGender === "female" ? acc + 1 : acc;
  }, 0);
  division.percentageGoalsByFemales = division.goals
    ? division.goalsByFemales / division.goals
    : 0;

  const divisionAttacks = divisionAttackActions.filter(
    (a) => a.lastActionOfAttack
  );
  division.attacksWithNoShots = divisionAttacks.reduce((acc, val) => {
    const attackShots = getShotsInAttack(
      divisionAttackActions,
      val.attackIndex
    );
    return attackShots === 0 ? acc + 1 : acc;
  }, 0);

  return division;
};

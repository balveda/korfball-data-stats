import { createShotsObjects, createAttacksObject } from "./klStatsFunctions";

const getShotsInAttack = (actions, attackIndex) => {
  return actions.reduce((acc, val) => {
    return (val.attackIndex === attackIndex) & val.shot ? acc + 1 : acc;
  }, 0);
};

export const getUpdatedTeams = ({ teams, actions }) => {
  teams.map((team) => {
    const teamAttackActions = actions.filter(
      (a) => a.attackTeamId === team.teamId && a.attackIndex > 0
    );
    const statsObject = createShotsObjects(teamAttackActions);
    Object.assign(statsObject, createAttacksObject(teamAttackActions));
    statsObject.goalsByFemales = teamAttackActions.reduce((acc, val) => {
      return val.goal && val.playerGender === "female" ? acc + 1 : acc;
    }, 0);
    statsObject.percentageGoalsByFemales = statsObject.goals
      ? statsObject.goalsByFemales / statsObject.goals
      : 0;
    statsObject.numberOfSubs = actions.reduce((acc, val) => {
      return team.teamId === val.substitutionTeamId ? acc + 1 : acc;
    }, 0);
    const cardActions = actions.filter((a) => a.cardTeamId === team.teamId);
    statsObject.cards = cardActions.length;
    const teamAttacks = teamAttackActions.filter((a) => a.lastActionOfAttack);
    statsObject.attacksWithNoShots = teamAttacks.reduce((acc, val) => {
      const attackShots = getShotsInAttack(teamAttackActions, val.attackIndex);
      return attackShots === 0 ? acc + 1 : acc;
    }, 0);
    team.statsObject = statsObject;
    return team;
  });
  return teams;
};

export const getBallOverDivision = (divisionLabel) => {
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

export const getDivisionsStats = ({ actions }) => {
  if (!actions.length) return null;
  const { homeTeamId, awayTeamId } = actions[0];
  return [
    {
      divisionLabel: "homeA",
      teamId: homeTeamId,
    },
    { divisionLabel: "homeD", teamId: homeTeamId },
    { divisionLabel: "awayA", teamId: awayTeamId },
    { divisionLabel: "awayD", teamId: awayTeamId },
  ]
    .map((division) => {
      division.divisionId = `${division.divisionLabel}`;
      const currentAction = actions.length ? actions[actions.length - 1] : null;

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

        division.divisionIndex = division.teamId === homeTeamId ? 4 : 3;
      }
      division.selectString = division.divisionLabel;

      const divisionAttackActions = actions.filter(
        (a) => a.attackDivision === division.divisionLabel
      );
      Object.assign(division, createShotsObjects(divisionAttackActions));
      Object.assign(division, createAttacksObject(divisionAttackActions));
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
    .sort((a, b) => (b.divisionIndex > a.divisionIndex ? 1 : -1));
};

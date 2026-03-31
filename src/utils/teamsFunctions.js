import {
  createEnhancedShotsObject,
  // createShotsObject,
  getShotsInAttack,
} from "./updateStatsFunctions";

export const getUpdatedTeams = ({ teams, actions }) => {
  teams.map((team) => {
    const teamAttackActions = actions.filter(
      (a) => a.attackTeamId === team.teamId && a.attackIndex > 0
    );
    const shotsObject = createEnhancedShotsObject(teamAttackActions);
    Object.assign(team, shotsObject);
    team.numberOfSubs = actions.reduce((acc, val) => {
      return team.teamId === val.substitutionTeamId ? acc + 1 : acc;
    }, 0);
    team.numberOfAttacks = teamAttackActions.reduce((acc, val) => {
      return val.lastActionOfAttack ? acc + 1 : acc;
    }, 0);
    team.attackSuccess = team.numberOfAttacks
      ? team.goals / team.numberOfAttacks
      : 0;
    team.timeInAttack = teamAttackActions.reduce((acc, val) => {
      return acc + val.addToMatchTime;
    }, 0);
    team.averageAttackDuration = team.numberOfAttacks
      ? team.timeInAttack / team.numberOfAttacks
      : 0;
    team.shotsPerAttack = team.numberOfAttacks
      ? team.shots / team.numberOfAttacks
      : 0;
    team.goalsByFemales = teamAttackActions.reduce((acc, val) => {
      return val.goal && val.playerGender === "female" ? acc + 1 : acc;
    }, 0);
    team.percentageGoalsByFemales = team.goals
      ? team.goalsByFemales / team.goals
      : 0;
    const cardActions = actions.filter((a) => a.cardTeamId === team.teamId);
    team.cards = cardActions.length;
    const teamAttacks = teamAttackActions.filter((a) => a.lastActionOfAttack);
    team.attacksWithNoShots = teamAttacks.reduce((acc, val) => {
      const attackShots = getShotsInAttack(teamAttackActions, val.attackIndex);
      return attackShots === 0 ? acc + 1 : acc;
    }, 0);
    return team;
  });
  return teams;
};

export const getUpdatedTeamsWithGenderBreakdown = ({
  teams,
  actions,
  malePlayerIds,
  femalePlayerIds,
}) => {
  teams.map((team) => {
    const teamAttackActions = actions.filter(
      (a) => a.attackTeamId === team.teamId && a.attackIndex > 0
    );
    const maleShotsObjectShooterMF = createEnhancedShotsObject(
      teamAttackActions.filter((a) =>
        malePlayerIds.includes(a.shootingPlayerId)
      )
    );
    const femaleShotsObjectShooterMF = createEnhancedShotsObject(
      teamAttackActions.filter(
        (a) => femalePlayerIds.includes(a.shootingPlayerId)
        // ||          femalePlayerIds.includes(a.collectPlayerId)
      )
    );
    team.shooterMF = {
      male: { ...maleShotsObjectShooterMF },
      female: { ...femaleShotsObjectShooterMF },
    };
    const maleShotsObjectCollectorMF = createEnhancedShotsObject(
      teamAttackActions.filter((a) =>
        malePlayerIds.includes(a.shootingPlayerId)
      )
    );
    const femaleShotsObjectCollectorMF = createEnhancedShotsObject(
      teamAttackActions.filter(
        (a) => femalePlayerIds.includes(a.shootingPlayerId)
        // ||          femalePlayerIds.includes(a.collectPlayerId)
      )
    );
    team.collectorMF = {
      male: { ...maleShotsObjectCollectorMF },
      female: { ...femaleShotsObjectCollectorMF },
    };
    team.allStats = createEnhancedShotsObject(teamAttackActions);

    return team;
  });
  return teams;
};

export const getEnhancedUpdatedTeams = ({
  teams,
  actions,
  malePlayerIds,
  femalePlayerIds,
}) => {
  teams.map((team) => {
    const teamAttackActions = actions.filter(
      (a) => a.attackTeamId === team.teamId && a.attackIndex > 0
    );
    const maleShotsObjectShooterMF = createEnhancedShotsObject(
      teamAttackActions.filter((a) =>
        malePlayerIds.includes(a.shootingPlayerId)
      )
    );
    const femaleShotsObjectShooterMF = createEnhancedShotsObject(
      teamAttackActions.filter((a) =>
        femalePlayerIds.includes(a.shootingPlayerId)
      )
    );
    team.shooterMF = {
      male: { ...maleShotsObjectShooterMF },
      female: { ...femaleShotsObjectShooterMF },
    };
    const maleShotsObjectCollectorMF = createEnhancedShotsObject(
      teamAttackActions.filter((a) => malePlayerIds.includes(a.collectPlayerId))
    );
    const femaleShotsObjectCollectorMF = createEnhancedShotsObject(
      teamAttackActions.filter((a) =>
        femalePlayerIds.includes(a.collectPlayerId)
      )
    );
    team.collectorMF = {
      male: { ...maleShotsObjectCollectorMF },
      female: { ...femaleShotsObjectCollectorMF },
    };
    const shotsObject = createEnhancedShotsObject(teamAttackActions);
    Object.assign(team, shotsObject);
    team.numberOfSubs = actions.reduce((acc, val) => {
      return team.teamId === val.substitutionTeamId ? acc + 1 : acc;
    }, 0);
    team.numberOfAttacks = teamAttackActions.reduce((acc, val) => {
      return val.lastActionOfAttack ? acc + 1 : acc;
    }, 0);
    team.attackSuccess = team.numberOfAttacks
      ? team.goals / team.numberOfAttacks
      : 0;
    team.timeInAttack = teamAttackActions.reduce((acc, val) => {
      return acc + val.addToMatchTime;
    }, 0);
    team.averageAttackDuration = team.numberOfAttacks
      ? team.timeInAttack / team.numberOfAttacks
      : 0;
    team.shotsPerAttack = team.numberOfAttacks
      ? team.shots / team.numberOfAttacks
      : 0;
    const cardActions = actions.filter((a) => a.cardTeamId === team.teamId);
    team.cards = cardActions.length;
    const teamAttacks = teamAttackActions.filter((a) => a.lastActionOfAttack);
    team.attacksWithNoShots = teamAttacks.reduce((acc, val) => {
      const attackShots = getShotsInAttack(teamAttackActions, val.attackIndex);
      return attackShots === 0 ? acc + 1 : acc;
    }, 0);
    return team;
  });
  return teams;
};

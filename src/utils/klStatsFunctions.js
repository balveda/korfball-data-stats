export const createShotsObject = (actions) => {
  const shotsObject = {};
  const shotActions = actions.filter((a) => a.shot);
  shotsObject.shots = shotActions.reduce((acc, val) => {
    return val.shot ? acc + 1 : acc;
  }, 0);
  shotsObject.goals = shotActions.reduce((acc, val) => {
    return val.goal ? acc + val.goal : acc;
  }, 0);

  shotsObject.shotGoalRatio = shotsObject.shots
    ? shotsObject.goals / shotsObject.shots
    : 0;

  return shotsObject;
};

export const createShotsObjects = (actions) => {
  const openShotTypes = ["long", "short", "running-in"];
  const staticShotTypes = ["penalty", "freePass"];
  const statsObject = createShotsObject(actions.filter((a) => a.shot));
  statsObject.open = createShotsObject(
    actions.filter((a) => openShotTypes.includes(a.shotType))
  );
  statsObject.static = createShotsObject(
    actions.filter((a) => staticShotTypes.includes(a.shotType))
  );
  ["long", "short", "running-in", "penalty", "freePass"].forEach((shotType) => {
    statsObject[shotType] = createShotsObject(
      actions.filter((a) => a.shotType === shotType)
    );
  });
  return statsObject;
};

export const createAttacksObject = (actions) => {
  const statsObject = {};
  const goals = actions.reduce((acc, val) => (val.goal ? acc + 1 : acc), 0);
  const shots = actions.reduce((acc, val) => (val.shot ? acc + 1 : acc), 0);
  statsObject.numberOfAttacks = actions.reduce((acc, val) => {
    return val.lastActionOfAttack ? acc + 1 : acc;
  }, 0);
  statsObject.attackSuccess = statsObject.numberOfAttacks
    ? goals / statsObject.numberOfAttacks
    : 0;
  statsObject.timeInAttack = actions.reduce((acc, val) => {
    return val.lastActionOfAttack ? acc + val.currentAttackTime : acc;
  }, 0);
  statsObject.averageAttackDuration = statsObject.numberOfAttacks
    ? statsObject.timeInAttack / statsObject.numberOfAttacks
    : 0;
  statsObject.shotsPerAttack = statsObject.numberOfAttacks
    ? shots / statsObject.numberOfAttacks
    : 0;
  return statsObject;
};

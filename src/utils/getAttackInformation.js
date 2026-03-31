export const getAttackInformation = ({ currentAction, actions }) => {
  const matchActions = actions.filter(
    (a) => a.matchId === currentAction.matchId
  );
  const endOfAttackAction = [...matchActions]
    .reverse()
    .find((a) => a.attackIndex === currentAction.startAttackIndex);
  if (!endOfAttackAction) return null;
  const attackDivisionPlayers = endOfAttackAction.attackDivisionPlayers;
  const attackDuration =
    endOfAttackAction.matchTimeInPeriod - currentAction.matchTimeInPeriod;
  const numberOfShots = matchActions.reduce((acc, val) => {
    return val.attackIndex === currentAction.startAttackIndex && val.shot
      ? acc + 1
      : acc;
  }, 0);
  const numberOfChangesOfPossession = matchActions.reduce((acc, val) => {
    return val.attackIndex === currentAction.startAttackIndex &&
      val.changeOfPossession
      ? acc + 1
      : acc;
  }, 0);
  return {
    attackDuration,
    numberOfShots,
    numberOfChangesOfPossession,
    attackDivisionPlayers,
  };
};

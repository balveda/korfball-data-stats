import { createShotsObjects } from "./klStatsFunctions";

export const getPlayersStats = ({ actions, players }) => {
  return [
    ...players.map((player) => {
      player.statsObject = createShotsObjects(
        actions.filter((a) => a.shootingPlayerId === player.playerId)
      );
      return player;
    }),
  ];
};

export const getStatsFromKlMatchesStats = ({ matchesStats }) => {
  const goals = matchesStats.reduce((acc, val) => {
    return val.goals ? acc + val.goals : acc;
  }, 0);
  const shots = matchesStats.reduce((acc, val) => {
    return val.shots ? acc + val.shots : acc;
  }, 0);
  const numberOfMatches = matchesStats.reduce((acc, val) => {
    return val.timeOnPitch ? acc + 1 : acc;
  }, 0);
  const started = matchesStats.reduce((acc, val) => {
    return val.started ? acc + 1 : acc;
  }, 0);
  const subbedIn = matchesStats.reduce((acc, val) => {
    return val.subbedIn ? acc + 1 : acc;
  }, 0);
  const subbedOut = matchesStats.reduce((acc, val) => {
    return val.subbedOut ? acc + 1 : acc;
  }, 0);
  const timeOnPitch = matchesStats.reduce((acc, val) => {
    return val.timeOnPitch ? acc + val.timeOnPitch : acc;
  }, 0);
  const openGoals = matchesStats.reduce((acc, val) => {
    return val.open.goals + acc;
  }, 0);
  const openShots = matchesStats.reduce((acc, val) => {
    return val.open.shots + acc;
  }, 0);
  const penaltyGoals = matchesStats.reduce((acc, val) => {
    return val.penalty.goals + acc;
  }, 0);
  const penaltyShots = matchesStats.reduce((acc, val) => {
    return val.penalty.shots + acc;
  }, 0);
  const freePassGoals = matchesStats.reduce((acc, val) => {
    return val.freePass.goals + acc;
  }, 0);
  const freePassShots = matchesStats.reduce((acc, val) => {
    return val.freePass.shots + acc;
  }, 0);
  return {
    goals,
    shots,
    shotGoalRatio: shots ? goals / shots : 0,
    started,
    subbedIn,
    subbedOut,
    timeOnPitch,
    numberOfMatches,
    openGoals,
    openPercentage: openShots ? openGoals / openShots : 0,
    penaltyGoals,
    penaltyPercentage: penaltyShots ? penaltyGoals / penaltyShots : 0,
    freePassGoals,
    freePassPercentage: freePassShots ? freePassGoals / freePassShots : 0,
  };
};

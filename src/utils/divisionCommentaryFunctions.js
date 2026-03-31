export const getDivisionFactoids = ({ actions, matchPeriod }) => {
  if (!actions.length) return [];

  const goalsThisPeriodActions = actions.filter(
    (a) =>
      a.type === "score" &&
      a.matchTimeSeconds >= matchPeriod.periodStartTime &&
      a.matchTimeSeconds <= matchPeriod.periodEndTime
  );

  return { matchPeriodId: matchPeriod.matchPeriodId, goalsThisPeriodActions };
};

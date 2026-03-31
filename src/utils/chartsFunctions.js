import { createShotsObject, getShotsInAttack } from "./updateStatsFunctions";

export const createChartDataFromAttacks = ({
  statTypeObjects,
  actions,
  teams,
}) => {
  const chartsData = [];
  teams.forEach((team) => {
    const teamId = team.teamId;
    const teamActions = actions.filter(
      (a) => a.attackTeamId === teamId && a.lastActionOfAttack
    );
    const teamAttacks = teamActions.filter((a) => a.lastActionOfAttack);
    teamAttacks.forEach((attack) => {
      const attackObject = {};
      const currentActionIndex = attack.actionIndex;
      const teamAttackActions = actions.filter(
        (a) => a.actionIndex <= currentActionIndex && a.attackTeamId === teamId
      );
      const totalShotsObject = createShotsObject(teamAttackActions);

      const teamAttacks = teamAttackActions.filter((a) => a.lastActionOfAttack);
      attackObject.timeInAttack = teamAttackActions.reduce((acc, val) => {
        return val.addToMatchTime ? acc + val.addToMatchTime : acc;
      }, 0);
      attackObject.goals = totalShotsObject.goals;
      attackObject.shots = totalShotsObject.shots;
      attackObject.attackSuccess = teamAttacks.length
        ? totalShotsObject.goals / teamAttacks.length
        : 0;
      attackObject.numberOfAttacks = teamAttacks.length;

      attackObject.shotsPerAttack = attackObject.numberOfAttacks
        ? totalShotsObject.shots / attackObject.numberOfAttacks
        : 0;

      attackObject.numberOfSubs = actions.reduce((acc, val) => {
        return val.actionIndex <= currentActionIndex &&
          val.substitutionTeamId === teamId
          ? acc + 1
          : acc;
      }, 0);

      attackObject.attacksWithNoShots = teamAttacks.reduce((acc, val) => {
        const attackShots = getShotsInAttack(
          teamAttackActions,
          val.attackIndex
        );
        return attackShots === 0 ? acc + 1 : acc;
      }, 0);

      attackObject.timeInAttack = teamAttackActions.reduce((acc, val) => {
        return val.addToMatchTime ? acc + val.addToMatchTime : acc;
      }, 0);

      attackObject.averageAttackDuration = attackObject.numberOfAttacks
        ? attackObject.timeInAttack / attackObject.numberOfAttacks
        : 0;
      statTypeObjects.forEach((statTypeObject) => {
        const display = statTypeObject.display.check({
          team,
          attackObject,
        });
        if (display) {
          chartsData.push({
            dataType: statTypeObject.statType,
            x: attack.matchTime,
            y:
              attackObject[statTypeObject.statType] ||
              attackObject[statTypeObject.statType] === 0
                ? attackObject[statTypeObject.statType]
                : totalShotsObject[statTypeObject.statType],
            teamId: teamId,
            matchPeriod: attack.matchPeriod,
            matchTimeInPeriod: attack.matchTimeInPeriod,
          });
        }
      });
    });
  });

  return chartsData;
};

export const createCharts = ({ statTypeObjects, chartsData, teams }) => {
  const charts = [];
  statTypeObjects.forEach((statTypeObject, index) => {
    const statType = statTypeObject.statType;
    const data = [
      {
        plotData: chartsData.filter(
          (d) =>
            d.dataType === statType &&
            d.teamId === teams[0].teamId &&
            d.y !== null
        ),
      },
      {
        plotData: chartsData.filter(
          (d) =>
            d.dataType === statType &&
            d.teamId === teams[1].teamId &&
            d.y !== null
        ),
      },
    ];

    const plot0 = data[0].plotData;
    const plot1 = data[1].plotData;
    if (plot0.length && plot1.length) {
      if (plot0[plot0.length - 1].x < plot1[plot1.length - 1].x) {
        plot0.push({
          ...plot0[plot0.length - 1],
          x: plot1[plot1.length - 1].x,
        });
      } else {
        plot1.push({
          ...plot1[plot1.length - 1],
          x: plot0[plot0.length - 1].x,
        });
      }

      // plot0.unshift({ ...plot0[0], x: 0 });
      // plot1.unshift({ ...plot1[0], x: 0 });
    }
    const chartIsEmpty = data.reduce((acc, val) => {
      return val.plotData.length ? false : acc;
    }, true);

    if (!chartIsEmpty) {
      const chart = {
        statType: statType,
        data,
        xFormat: statTypeObject.format,
        xAxisLabel: "match time",
        yFormat: statTypeObject.format,
        yAxisLabel: statTypeObject.statLabel,
        title: statTypeObject.statLabel,
        chartId: `chart${index}`,
        legendPosition: "bottom-right",
      };
      charts.push(chart);
    }
  });

  return charts;
};

export const createChartStats = (items) => {
  const shots = items.reduce((acc, val) => {
    return acc + val.numberOfShots;
  }, 0);
  const goals = items.reduce((acc, val) => {
    return acc + val.numberOfGoals;
  }, 0);
  const numberOfAttacks = items.reduce((acc, val) => {
    return acc + val.numberOfAttacks;
  }, 0);
  const totalAttackTime = items.reduce((acc, val) => {
    return acc + val.totalAttackTime;
  }, 0);
  const missedShots = items.reduce((acc, val) => {
    return acc + val.numberOfMissedShots;
  }, 0);
  const missedShotsRetained = items.reduce((acc, val) => {
    return acc + val.numberOfMissedAndRetainedShots;
  }, 0);
  const firstShots = items.reduce((acc, val) => {
    return acc + val.numberOfFirstShots;
  }, 0);
  const timeToFirstShots = items.reduce((acc, val) => {
    return acc + val.totalTimeToFirstShots;
  }, 0);
  const recycledShots = items.reduce((acc, val) => {
    return acc + val.numberOfRecycledShots;
  }, 0);
  const timeToRecycledShots = items.reduce((acc, val) => {
    return acc + val.totalTimeForRecycledShots;
  }, 0);
  const hitKorfShots = items.reduce((acc, val) => {
    return acc + val.numberOfShotsThatHitKorf;
  }, 0);
  const hitKorfAndRetainedShots = items.reduce((acc, val) => {
    return acc + val.numberOfShotsThatHitKorfAndRetained;
  }, 0);
  const missedKorfShots = items.reduce((acc, val) => {
    return acc + val.numberOfShotsThatMissedKorf;
  }, 0);
  const missedKorfAndRetainedShots = items.reduce((acc, val) => {
    return acc + val.numberOfShotsThatMissedKorfAndRetained;
  }, 0);
  return {
    shotGoalRatio: shots ? goals / shots : null,
    attackSuccess: numberOfAttacks ? goals / numberOfAttacks : null,
    averageAttackDuration: numberOfAttacks
      ? totalAttackTime / numberOfAttacks
      : null,
    ratioOfMissedShotsRetained: missedShots
      ? missedShotsRetained / missedShots
      : null,
    timeToFirstShot: firstShots ? timeToFirstShots / firstShots : null,
    timeToRecycledShot: recycledShots
      ? timeToRecycledShots / recycledShots
      : null,
    hitKorfRatio: shots ? hitKorfShots / shots : null,
    hitKorfAndRetainedRatio: hitKorfShots
      ? hitKorfAndRetainedShots / hitKorfShots
      : null,
    missedKorfAndRetainedRatio: missedKorfShots
      ? missedKorfAndRetainedShots / missedKorfShots
      : null,
  };
};

export const getWinLoseFromDataAttributeAdvantage = (
  dataAttribute,
  leagues
) => {
  const allMatches = [];
  let win = 0;
  let loss = 0;
  let draw = 0;
  leagues
    .filter((l) => l.active)
    .forEach((league) => {
      allMatches.push(...league.matches);
    });
  allMatches.forEach((match) => {
    const { summary, homeScore, awayScore, homeTeamId, awayTeamId } = match;
    const homeTeamSummary = summary.find((t) => t.teamId === homeTeamId);
    const awayTeamSummary = summary.find((t) => t.teamId === awayTeamId);

    const homeAdvantage =
      homeTeamSummary[dataAttribute] > awayTeamSummary[dataAttribute];

    if (homeScore > awayScore) {
      if (homeAdvantage) {
        win += 1;
      } else {
        loss += 1;
      }
    }
    if (homeScore < awayScore) {
      if (!homeAdvantage) {
        win += 1;
      } else {
        loss += 1;
      }
    }
    if (homeScore === awayScore) {
      draw += 1;
    }
  });
  return { win, loss, draw };
};

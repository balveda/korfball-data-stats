export const playersScatterPlotConfig = {
  chartType: "scatterChart",
  title: "Explore player statistics",
  id: "playersScatterChart",
  dataId: "uniquePlayerId",
  duration: 1000,
  outerWidth: 800,
  outerHeight: 400,
  margin: {
    top: 20,
    right: 60,
    bottom: 90,
    left: 80,
  },
  circleRadius: 5,
  keyCircleRadius: 10,
  dataAttributes: [
    {
      dataAttribute: "numberOfAttacks",
      label: "Number of attacks",
      allowBrushX: true,
      brushLabel: "Filter players by total attacks",
      hideInComparison: true,
      valueFormat: (d) => d,
    },
    {
      dataAttribute: "goalsPerAttack",
      label: "Goals per attack",
      allowBrushX: false,
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
      average: (data) => {
        const numberOfAttacks = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.numberOfAttacks + acc;
            }, 0)
          );
        }, 0);
        const goals = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.goals + acc;
            }, 0)
          );
        }, 0);
        return numberOfAttacks ? goals / numberOfAttacks : 0;
      },
      description:
        "The percentage of every attack within which the player scores a goal",
    },
    {
      dataAttribute: "assistsPerAttack",
      label: "Assists per attack",
      allowBrushX: false,
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
      average: (data) => {
        const numberOfAttacks = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.numberOfAttacks + acc;
            }, 0)
          );
        }, 0);
        const assists = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.assists + acc;
            }, 0)
          );
        }, 0);
        return numberOfAttacks ? assists / numberOfAttacks : 0;
      },
      description:
        "The percentage of every attack within which the player makes an assist for a goal",
    },
    {
      dataAttribute: "offensiveRetentionsPerAttack",
      label: "Collections per attack",
      allowBrushX: false,
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
      average: (data) => {
        const numberOfAttacks = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.numberOfAttacks + acc;
            }, 0)
          );
        }, 0);
        const offensiveRetentions = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.offensiveRetentions + acc;
            }, 0)
          );
        }, 0);
        return numberOfAttacks ? offensiveRetentions / numberOfAttacks : 0;
      },
      description:
        "The percentage of every attack that the player makes an offensive retention",
    },
    {
      dataAttribute: "shotPercentage",
      label: "Shot percentage",
      allowBrushX: true,
      brushLabel: "Filter players by shot percentage",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
      average: (data) => {
        const shots = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.shots + acc;
            }, 0)
          );
        }, 0);
        const goals = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.goals + acc;
            }, 0)
          );
        }, 0);
        return shots ? goals / shots : 0;
      },
      description:
        "The percentage of player shots that is scored. Excludes shots that result in a penalty",
    },
    // {
    //   dataAttribute: "goals",
    //   label: "Goals scored",
    //   allowBrushX: true,
    //   brushLabel: "Filter players by goals scored",
    //   valueFormat: (d) => d,
    // },
    // {
    //   dataAttribute: "shots",
    //   label: "Shots taken",
    //   valueFormat: (d) => d,
    // },
    {
      dataAttribute: "attackSuccess",
      label: "Attack success",
      allowBrushX: true,
      brushLabel: "Filter players by attack success",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
      average: (data) => {
        const numberOfAttacks = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.numberOfAttacks + acc;
            }, 0)
          );
        }, 0);
        const attackGoals = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.attackGoals + acc;
            }, 0)
          );
        }, 0);
        return numberOfAttacks ? attackGoals / numberOfAttacks : 0;
      },
      description:
        "The percentage of every attack involving the player that results in a goal",
    },
    {
      dataAttribute: "defenceSuccess",
      label: "Defence success",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
      average: (data) => {
        const numberOfDefences = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.numberOfDefences + acc;
            }, 0)
          );
        }, 0);
        const defenceGoals = data.reduce((a, v) => {
          return (
            a +
            v.matchesStats.reduce((acc, val) => {
              return val.defenceGoals + acc;
            }, 0)
          );
        }, 0);
        return numberOfDefences ? 1 - defenceGoals / numberOfDefences : 0;
      },
      description:
        "The percentage of every defence involving the player that results in a goal conceded",
    },
  ],
  colourScales: [
    {
      scaleDataType: "competitions",
      scaleDataAttribute: "competitionId",
      scaleDataAttributeLegendLabel: "competitionName",
      scaleType: "ordinal",
      range: ["#102B61", "#E96D12", "#38448A"],
      domain: () => [1, 2, 3],
    },
    {
      scaleDataType: "teams",
      scaleDataAttribute: "teamId",
      scaleDataAttributeLegendLabel: "teamName",
      scaleType: "ordinal",
      range: [
        "rgb(17,43,98)",
        "rgb(82,222,169)",
        "rgb(142,16,35)",
        "rgb(148,234,91)",
        "rgb(253,30,110)",
        "rgb(108,154,135)",
        "rgb(194,109,72)",
        "rgb(185,220,202)",
        "rgb(25,79,70)",
        "rgb(239,187,162)",
        "rgb(94,52,188)",
        "rgb(209,221,104)",
        "rgb(139,141,188)",
        "rgb(32,245,61)",
        "rgb(236,155,250)",
      ],
      domain: (d) => {
        return d.reduce((acc, val) => {
          if (acc.includes(val.teamId)) {
            return acc;
          } else {
            acc.push(val.teamId);
            return acc;
          }
        }, []);
      },
    },
  ],
  opacityScales: [
    {
      scaleDataType: "maleHighlight",
      scaleDataAttribute: "playerGender",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return ["male", "female"];
      },
    },
    {
      scaleDataType: "femaleHighlight",
      scaleDataAttribute: "playerGender",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return ["female", "male"];
      },
    },
    {
      scaleDataType: "competition1",
      scaleDataAttribute: "competitionId",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return [1, 2];
      },
    },
    {
      scaleDataType: "competition2",
      scaleDataAttribute: "competitionId",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return [2, 1];
      },
    },
  ],
};

export const shotsExplorerConfig = {
  chartType: "forceSplitChart",
  chartTitle: "Explore shots",
  id: "shotsScatterChart",
  dataId: "uniquePlayerId",
  duration: 1000,
  outerWidth: 800,
  outerHeight: 400,
  margin: {
    top: 20,
    right: 120,
    bottom: 100,
    left: 80,
  },
  circleRadius: 5,
  keyCircleRadius: 10,
  categories: [
    {
      category: "shotOutcome",
      label: "Shot outcome",
      options: [
        { option: "goal", label: "goal" },
        { option: "hit", label: "hit" },
        { option: "missed", label: "missed" },
        { option: "blocked", label: "blocked" },
        { option: "defended", label: "defended" },
      ],
    },
    {
      category: "shotPossessionFinal",
      label: "Retention outcome",
      options: [
        { option: "goalAndMissesd", label: "goal/retained" },
        { option: "lost", label: "lost" },
      ],
    },
    {
      category: "shotType",
      label: "Shot type",
      options: [
        { option: "open", label: "open" },
        { option: "penalty", label: "penalty" },
        { option: "freePass", label: "free-pass" },
      ],
    },
  ],
  colourScales: [
    {
      scaleDataType: "competitions",
      scaleDataAttribute: "competitionId",
      scaleDataAttributeLegendLabel: "competitionName",
      scaleType: "ordinal",
      range: ["#102B61", "#E96D12", "#38448A"],
      domain: () => [1, 2, 3],
    },
    {
      scaleDataType: "teams",
      scaleDataAttribute: "teamId",
      scaleDataAttributeLegendLabel: "teamName",
      scaleType: "ordinal",
      range: [
        "rgb(17,43,98)",
        "rgb(82,222,169)",
        "rgb(142,16,35)",
        "rgb(148,234,91)",
        "rgb(253,30,110)",
        "rgb(108,154,135)",
        "rgb(194,109,72)",
        "rgb(185,220,202)",
        "rgb(25,79,70)",
        "rgb(239,187,162)",
        "rgb(94,52,188)",
        "rgb(209,221,104)",
        "rgb(139,141,188)",
        "rgb(32,245,61)",
        "rgb(236,155,250)",
      ],
      domain: (d) => {
        return d.reduce((acc, val) => {
          if (acc.includes(val.teamId)) {
            return acc;
          } else {
            acc.push(val.teamId);
            return acc;
          }
        }, []);
      },
    },
  ],
  opacityScales: [
    {
      scaleDataType: "maleHighlight",
      scaleDataAttribute: "playerGender",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return ["male", "female"];
      },
    },
    {
      scaleDataType: "femaleHighlight",
      scaleDataAttribute: "playerGender",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return ["female", "male"];
      },
    },
    {
      scaleDataType: "competition1",
      scaleDataAttribute: "competitionId",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return [1, 2];
      },
    },
    {
      scaleDataType: "competition2",
      scaleDataAttribute: "competitionId",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return [2, 1];
      },
    },
  ],
};

export const playersHistogramConfig = {
  chartType: "histogram",
  chartTitle: "Filter% of competition played",
  id: "playersHistogram",
  duration: 1000,
  outerWidth: 800,
  outerHeight: 100,
  margin: {
    top: 10,
    right: 30,
    bottom: 30,
    left: 30,
  },
};

export const divisionsScatterPlotConfig = {
  chartType: "scatterChart",
  title: "Explore divisions",
  id: "divisionsScatterChart",
  dataId: "divisionId",
  duration: 1000,
  outerWidth: 800,
  outerHeight: 400,
  margin: {
    top: 20,
    right: 50,
    bottom: 80,
    left: 80,
  },
  circleRadius: 5,
  keyCircleRadius: 10,
  dataAttributes: [
    {
      dataAttribute: "numberOfAttacks",
      label: "Number of attacks",
      allowBrushX: true,
      brushLabel: "Filter division by total attacks",
      hideInComparison: true,
      valueFormat: (d) => d,
    },
    {
      dataAttribute: "goalsPerAttack",
      label: "Goals per attack",
      allowBrushX: false,
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
    {
      dataAttribute: "offensiveRetentionsPerAttack",
      label: "Collections per attack",
      allowBrushX: false,
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
    {
      dataAttribute: "shotPercentage",
      label: "Shot percentage",
      allowBrushX: true,
      brushLabel: "Filter players by shot percentage",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
    // {
    //   dataAttribute: "goals",
    //   label: "Goals scored",
    //   allowBrushX: true,
    //   brushLabel: "Filter players by goals scored",
    //   valueFormat: (d) => d,
    // },
    // {
    //   dataAttribute: "shots",
    //   label: "Shots taken",
    //   valueFormat: (d) => d,
    // },
    {
      dataAttribute: "attackSuccess",
      label: "Attack success",
      allowBrushX: true,
      brushLabel: "Filter players by attack success",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
    {
      dataAttribute: "defenceSuccess",
      label: "Defence success",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
  ],
  colourScales: [
    {
      scaleDataType: "competitions",
      scaleDataAttribute: "competitionId",
      scaleDataAttributeLegendLabel: "competitionName",
      scaleType: "ordinal",
      range: ["#102B61", "#E96D12", "#38448A"],
      domain: () => [1, 2, 3],
    },
    {
      scaleDataType: "teams",
      scaleDataAttribute: "teamId",
      scaleDataAttributeLegendLabel: "teamName",
      scaleType: "ordinal",
      range: [
        "rgb(17,43,98)",
        "rgb(82,222,169)",
        "rgb(142,16,35)",
        "rgb(148,234,91)",
        "rgb(253,30,110)",
        "rgb(108,154,135)",
        "rgb(194,109,72)",
        "rgb(185,220,202)",
        "rgb(25,79,70)",
        "rgb(239,187,162)",
        "rgb(94,52,188)",
        "rgb(209,221,104)",
        "rgb(139,141,188)",
        "rgb(32,245,61)",
        "rgb(236,155,250)",
      ],
      domain: (d) => {
        return d.reduce((acc, val) => {
          if (acc.includes(val.teamId)) {
            return acc;
          } else {
            acc.push(val.teamId);
            return acc;
          }
        }, []);
      },
    },
  ],
  opacityScales: [
    {
      scaleDataType: "maleHighlight",
      scaleDataAttribute: "playerGender",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return ["male", "female"];
      },
    },
    {
      scaleDataType: "femaleHighlight",
      scaleDataAttribute: "playerGender",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return ["female", "male"];
      },
    },
    {
      scaleDataType: "competition1",
      scaleDataAttribute: "competitionId",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return [1, 2];
      },
    },
    {
      scaleDataType: "competition2",
      scaleDataAttribute: "competitionId",
      scaleType: "ordinal",
      range: [0.8, 0.1],
      domain: () => {
        return [2, 1];
      },
    },
  ],
};

export const attacksTimeFilterConfig = {
  chartType: "histogram",
  chartTitle: "Filter % of match played",
  id: "attacksTimeFilter",
  duration: 1000,
  outerHeight: 150,
  margin: {
    top: 30,
    right: 30,
    bottom: 40,
    left: 30,
  },
};

export const matchPlayersScatterPlotConfig = {
  chartType: "scatterChart",
  title: "Explore player statistics",
  id: "matchPlayersScatterChart",
  dataId: "playerId",
  duration: 1000,
  outerWidth: 800,
  outerHeight: 400,
  margin: {
    top: 50,
    right: 50,
    bottom: 70,
    left: 80,
  },
  circleRadius: 10,
  keyCircleRadius: 10,
  dataAttributes: [
    {
      dataAttribute: "shots",
      label: "Shots",
      allowBrushX: true,
      brushLabel: "Filter players by total shots",
      hideInComparison: true,
      valueFormat: (d) => d,
    },
    {
      dataAttribute: "goals",
      label: "Goals",
      allowBrushX: false,
      valueFormat: (d) => d,
    },
    {
      dataAttribute: "assists",
      label: "Assists",
      allowBrushX: false,
      valueFormat: (d) => d,
    },
    {
      dataAttribute: "collections",
      label: "Retentions",
      allowBrushX: false,
      valueFormat: (d) => d,
    },
    {
      dataAttribute: "shotGoalRatio",
      label: "Shot percentage",
      allowBrushX: true,
      brushLabel: "Filter players by shot percentage",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
  ],
};

export const matchDivisionsScatterPlotConfig = {
  chartType: "scatterChart",
  title: "Explore division statistics",
  id: "matchDivisionsScatterChart",
  dataId: "divisionLabel",
  duration: 1000,
  outerWidth: 800,
  outerHeight: 400,
  margin: {
    top: 20,
    right: 50,
    bottom: 80,
    left: 80,
  },
  circleRadius: 5,
  keyCircleRadius: 10,
  dataAttributes: [
    {
      dataAttribute: "numberOfAttacks",
      label: "Number of attacks",
      allowBrushX: true,
      brushLabel: "Filter players by total attacks",
      hideInComparison: true,
      valueFormat: (d) => d,
    },
    {
      dataAttribute: "attackSuccess",
      label: "Attack success",
      allowBrushX: true,
      brushLabel: "Filter players by attack success",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
    {
      dataAttribute: "shotsPerAttack",
      label: "Shots per attack",
      allowBrushX: false,
      valueFormat: (d) => parseInt(d * 10, 10) / 10,
    },
    {
      dataAttribute: "shotPercentage",
      label: "Shot percentage",
      allowBrushX: true,
      brushLabel: "Filter players by shot percentage",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
    {
      dataAttribute: "goals",
      label: "Goals",
      allowBrushX: true,
      brushLabel: "Filter players by goals scored",
      valueFormat: (d) => d,
    },
    {
      dataAttribute: "shots",
      label: "Shots",
      valueFormat: (d) => d,
    },
  ],
};

export const matchTeamsScatterPlotConfig = {
  chartType: "scatterChart",
  title: "Explore division statistics",
  id: "matchDivisionsScatterChart",
  dataId: "divisionLabel",
  duration: 1000,
  outerWidth: 800,
  outerHeight: 400,
  margin: {
    top: 20,
    right: 50,
    bottom: 80,
    left: 80,
  },
  circleRadius: 5,
  keyCircleRadius: 10,
  dataAttributes: [
    {
      dataAttribute: "numberOfAttacks",
      label: "Number of attacks",
      allowBrushX: true,
      brushLabel: "Filter players by total attacks",
      hideInComparison: true,
      valueFormat: (d) => d,
    },
    {
      dataAttribute: "goalsPerAttack",
      label: "Goals per attack",
      allowBrushX: false,
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
    {
      dataAttribute: "assistsPerAttack",
      label: "Assists per attack",
      allowBrushX: false,
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
    {
      dataAttribute: "offensiveRetentionsPerAttack",
      label: "Collections per attack",
      allowBrushX: false,
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
    {
      dataAttribute: "shotGoalRatio",
      label: "Shot percentage",
      allowBrushX: true,
      brushLabel: "Filter players by shot percentage",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
    {
      dataAttribute: "goals",
      label: "Goals scored",
      allowBrushX: true,
      brushLabel: "Filter players by goals scored",
      valueFormat: (d) => d,
    },
    {
      dataAttribute: "shots",
      label: "Shots taken",
      valueFormat: (d) => d,
    },
    {
      dataAttribute: "attackSuccess",
      label: "Attack success",
      allowBrushX: true,
      brushLabel: "Filter players by attack success",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
    {
      dataAttribute: "defenceSuccess",
      label: "Defence success",
      valueFormat: (d) => `${parseInt(d * 100, 10)}%`,
    },
  ],
};

export const matchCaptureSummaryConfig = {
  chartType: "bar",
  chartTitle: "Match capture summary",
  id: "matchCaptureSummary",
  duration: 1000,
  outerHeight: 150,
  margin: {
    top: 30,
    right: 30,
    bottom: 40,
    left: 30,
  },
};

export const timeToShotConfig = {
  chartType: "timeToShot",
  chartTitle: "Time to shot",
  id: "timeToShotChart",
  duration: 1000,
  outerWidth: 800,
  outerHeight: 400,
  margin: {
    top: 20,
    right: 120,
    bottom: 100,
    left: 80,
  },
};

export const teamsExplorerChartsConfig = [
  {
    dataSet: "teams",
    sectionType: "explorer",
    chartType: "teamsExplorer",
    width: 600,
    height: 800,
    chartTitle: "Filter and sort teams to reveal interesting information",
    id: "teamsExplorer",
    competitionId: null,
    dataAttributes: [
      {
        dataAttribute: "attackSuccess",
        label: "Attack success %",
        valueFormat: "percentage0",
        description: "Success is defined as scoring a goal within an attack",
        functions: {
          teamSummary(teamValue, format) {
            return `score in ${format(teamValue)} of attacks`;
          },
        },
      },
      {
        dataAttribute: "shotGoalRatio",
        label: "Shot percentage",
        valueFormat: "percentage0",
        description: "The percentage of all shots that are a goal",
        functions: {
          teamSummary(teamValue, format) {
            return `score on ${format(teamValue)} of shots`;
          },
        },
      },

      {
        dataAttribute: "averageAttackDuration",
        label: "Average attack duration",
        valueFormat: "round0s",
        description: "The average duration of each attack",
        functions: {
          teamSummary(teamValue, format) {
            return `average attack duration is ${format(teamValue)}`;
          },
        },
      },
      {
        dataAttribute: "timeToFirstShot",
        label: "Average time to first shot of attack",
        valueFormat: "round0s",
        description:
          "The average time from the start of an attack until the first shot",
        functions: {
          teamSummary(teamValue, format) {
            return `shot their first shot of the attack on average ${format(
              teamValue
            )} from the beginning of the attack`;
          },
        },
      },
      {
        dataAttribute: "timeToRecycledShot",
        label: "Average time to recycled shot",
        valueFormat: "round0s",
        description:
          "The average time from the retaining the ball after a shot until the next shot",
        functions: {
          teamSummary(teamValue, format) {
            return `shot their next shot on average ${format(
              teamValue
            )} after retaining the ball from the previous shot`;
          },
        },
      },
      {
        dataAttribute: "hitKorfRatio",
        label: "Hit korf or goal",
        valueFormat: "percentage0",
        description:
          "The percentage of shots that either go in or hit the korf",
        functions: {
          teamSummary(teamValue, format) {
            return `scored or hit the korf on a average ${format(
              teamValue
            )} all shots`;
          },
        },
      },
      {
        dataAttribute: "ratioOfMissedShotsRetained",
        label: "Non-scoring shot retained",
        valueFormat: "percentage0",
        description: "The percentage of non-scoring shots that were retained",
        functions: {
          teamSummary(teamValue, format) {
            return `retained the ball on average ${format(
              teamValue
            )} after every non-scoring shot`;
          },
        },
      },

      {
        dataAttribute: "hitKorfAndRetainedRatio",
        label: "Non-scoring shot, hit korf and retained",
        valueFormat: "percentage0",
        description:
          "The percentage of non-scoring shots that hit the korf and were retained",
        functions: {
          teamSummary(teamValue, format) {
            return `retained ${format(
              teamValue
            )} of non-scoring shots that hit the korf`;
          },
        },
      },
      {
        dataAttribute: "missedKorfAndRetainedRatio",
        label: "Non-scoring shot, missed korf and retained",
        valueFormat: "percentage0",
        description:
          "The percentage of non-scoring shots that missed the korf and were retained",
        functions: {
          teamSummary(teamValue, format) {
            return `retained ${format(
              teamValue
            )} of non-scoring shots that missed the korf`;
          },
        },
      },
    ],
  },
];

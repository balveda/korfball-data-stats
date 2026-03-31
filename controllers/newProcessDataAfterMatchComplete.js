const Players = require("../models/players");
const Teams = require("../models/teams");
const Actions = require("../models/actions");
const Matches = require("../models/matches");
const UniquePlayers = require("../models/uniquePlayers");
const Leagues = require("../models/leagues");
const Divisions = require("../models/divisions");

const WkMatches = require("../models/wk/wkMatches");
const WkTeams = require("../models/wk/wkTeams");
const WkCompetitions = require("../models/wk/wkCompetitions");

const { nanoid } = require("nanoid");

const formatPlayerNameToTitleCase = (str) => {
  const doNoChange = ["den", "de", "der", "van"];
  return str
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .split(" ")
    .map(function (word) {
      return doNoChange.includes(word)
        ? word
        : word.replace(word[0], word[0].toUpperCase());
    })
    .join(" ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\?/g, "");
};

const createShotsObject = (actions) => {
  const shotsObject = {};
  const shotActions = actions.filter(
    (a) => a.shot && a.whistleType !== "penalty"
  );
  shotsObject.shots = shotActions.reduce((acc, val) => {
    return val.shot ? acc + 1 : acc;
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

const getShotsInAttack = (actions, attackIndex) => {
  return actions.reduce((acc, val) => {
    return (val.attackIndex === attackIndex) & val.shot ? acc + 1 : acc;
  }, 0);
};

const createNewUniquePlayerObject = ({ competition, player, team }) => {
  const uniquePlayerId = `${competition.leagueId}${nanoid()}`;
  const playerName = formatPlayerNameToTitleCase(player.playerName);
  return {
    uniquePlayerId,
    wkPlayerId: player.clonePlayerId,
    uniquePlayerIds: [uniquePlayerId],
    teamName: team.teamName,
    playerGender: player.playerGender,
    playerName,
    wkTeamId: player.wkTeamId,
    wkCloneTeamIds: [player.wkTeamId],
    competitionIds: [player.competitionId],
    competitionId: player.competitionId,
    playerUrl: playerName.replace(/ /g, "-").toLowerCase(),
    leagueId: competition.leagueId,
    matchesStats: [],
    primary: true,
  };
};

const createDataStats = ({ actions }) => {
  const matchIds = actions.reduce((acc, val) => {
    return acc.includes(val.matchId) ? acc : [...acc, val.matchId];
  }, []);
  const shotActions = actions.filter(
    (a) => a.shot && a.whistleType !== "penalty"
  );
  const goalActions = shotActions.filter((a) => a.goal);
  const missedShotActions = shotActions.filter((a) => !a.goal);
  const missedShotAndRetainedActions = missedShotActions.filter(
    (a) => a.shotPossessionFinal === "retained"
  );
  const endAttackActions = actions.filter((a) => a.lastActionOfAttack);

  const totalMatchTime = actions.reduce((acc, val) => {
    return val.matchComplete ? val.matchTime + acc : acc;
  }, 0);

  const totalAttackTime = endAttackActions.reduce((acc, val) => {
    return val.currentAttackTime + acc;
  }, 0);

  const firstShotActions = shotActions.filter(
    (a) => a.shotNumberInThisAttack === 1
  );

  const recycledShotActions = shotActions.filter(
    (a) => a.shotNumberInThisAttack > 1
  );

  const hitKorfShotActions = shotActions.filter((a) =>
    ["goal", "hit"].includes(a.shotOutcome)
  );
  const hitKorfAndRetainedShotActions = hitKorfShotActions.filter(
    (a) => a.shotPossessionFinal === "retained"
  );

  const timeToAllRecycledShots = recycledShotActions.reduce((acc, val) => {
    return val.matchTimeSinceLastShot ? acc + val.matchTimeSinceLastShot : acc;
  }, 0);

  const timeToAllFirstShots = firstShotActions.reduce((acc, val) => {
    return acc + val.currentAttackTime;
  }, 0);

  const missedKorfShotActions = shotActions.filter(
    (a) => !["goal", "hit"].includes(a.shotOutcome)
  );
  const missedKorfAndRetainedShotActions = missedKorfShotActions.filter(
    (a) => a.shotPossessionFinal === "retained"
  );
  const videoTime =
    actions.reduce((acc, val) => {
      return val.actionType === "startMatch" ? val.createdAt : acc;
    }, 0) -
    actions.reduce((acc, val) => {
      return val.matchComplete ? val.createdAt : acc;
    }, 0);

  return {
    numberOfMatches: matchIds.length,
    numberOfShots: shotActions.length,
    numberOfGoals: goalActions.length,
    numberOfAttacks: endAttackActions.length,
    totalAttackTime,
    totalMatchTime,
    numberOfMissedShots: missedShotActions.length,
    numberOfMissedAndRetainedShots: missedShotAndRetainedActions.length,
    numberOfFirstShots: firstShotActions.length,
    numberOfRecycledShots: recycledShotActions.length,
    totalTimeToFirstShots: timeToAllFirstShots,
    totalTimeForRecycledShots: timeToAllRecycledShots,
    numberOfShotsThatHitKorf: hitKorfShotActions.length,
    numberOfShotsThatHitKorfAndRetained: hitKorfAndRetainedShotActions.length,
    numberOfShotsThatMissedKorf: missedKorfShotActions.length,
    numberOfShotsThatMissedKorfAndRetained:
      missedKorfAndRetainedShotActions.length,
    videoTime,
  };
};

const createStats = (items) => {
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

const getPlayerDivisionMatchStats = ({ actions, wkPlayerId }) => {
  const attackActions = actions.filter(
    (a) => a.lastActionOfAttack && a.attackDivisionPlayers.includes(wkPlayerId)
  );
  const attackGoals = attackActions.reduce((acc, val) => {
    return val.goal ? acc + 1 : acc;
  }, 0);
  const defenceActions = actions.filter(
    (a) => a.lastActionOfAttack && a.defenceDivisionPlayers.includes(wkPlayerId)
  );
  const defenceGoals = defenceActions.reduce((acc, val) => {
    return val.goal ? acc + 1 : acc;
  }, 0);
  return {
    numberOfAttacks: attackActions.length,
    numberOfDefences: defenceActions.length,
    attackGoals: attackGoals,
    defenceGoals: defenceGoals,
  };
};

const getUpdatedTeams = ({ teams, actions }) => {
  teams.map((team, index) => {
    const teamAttackActions = actions.filter(
      (a) => a.attackTeamId === team.teamId && a.attackIndex > 0
    );
    const shotsObject = createShotsObject(teamAttackActions);
    Object.assign(team, shotsObject);
    const dataStats = createDataStats({ actions: teamAttackActions });
    const stats = createStats([dataStats]);
    const teamAttacks = teamAttackActions.filter((a) => a.lastActionOfAttack);
    team.matchRole = index === 0 ? "home" : "away";
    team.numberOfAttacks = teamAttackActions.reduce((acc, val) => {
      return val.lastActionOfAttack ? acc + 1 : acc;
    }, 0);
    team.attacksWithNoShots = teamAttacks.reduce((acc, val) => {
      const attackShots = getShotsInAttack(teamAttackActions, val.attackIndex);
      return attackShots === 0 ? acc + 1 : acc;
    }, 0);
    team.numberOfSubs = actions.reduce((acc, val) => {
      return team.teamId === val.substitutionTeamId ? acc + 1 : acc;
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
    Object.assign(team, dataStats);
    Object.assign(team, stats);
    return team;
  });
  return teams;
};

const sumObjectsByKey = (...objs) => {
  return objs.reduce((a, b) => {
    for (let k in b) {
      if (Object.prototype.hasOwnProperty.call(b, k)) a[k] = (a[k] || 0) + b[k];
    }
    return a;
  }, {});
};

// update functions

const addDetailToMatchActions = async ({ matchId }) => {
  const match = await Matches.findOne({ matchId });
  const actions = await Actions.find({ matchId }).sort({
    actionIndex: 1,
  });
  const players = await Players.find({
    matchId: match.matchId,
  });
  const currentPlayers = [
    ...players.map((p) => {
      p.divisionLabel = p.startingPosition;
      return p;
    }),
  ];
  for (const action of actions) {
    if (action.actionType === "substitution") {
      const playerOut = currentPlayers.find(
        (player) => player.playerId === action.playerOutId
      );
      const playerOutDivisionLabel = playerOut.divisionLabel;
      const playerIn = currentPlayers.find(
        (player) => player.playerId === action.playerInId
      );
      playerIn.divisionLabel = playerOutDivisionLabel;
      playerOut.divisionLabel = `${playerOutDivisionLabel.substring(0, 4)}Sub`;
    }

    action.attackDivisionPlayers = currentPlayers
      .filter((p) => p.divisionLabel === action.attackDivision)
      .map((p) => p.clonePlayerId)
      .sort((a, b) => a - b);

    action.defenceDivisionPlayers = currentPlayers
      .filter((p) => p.divisionLabel === action.defenceDivision)
      .map((p) => p.clonePlayerId)
      .sort((a, b) => a - b);

    action.attackDivisionId = action.attackDivisionPlayers.join("-");
    action.defenceDivisionId = action.defenceDivisionPlayers.join("-");

    const actionsInThisAttackUpUntilNow = actions.filter(
      (a) =>
        a.attackIndex === action.attackIndex &&
        a.actionIndex <= action.actionIndex
    );
    const currentAttackStartTime = actionsInThisAttackUpUntilNow.reduce(
      (acc, val) => {
        return !acc ? val.matchTime : acc;
      },
      null
    );
    action.currentAttackTime = actionsInThisAttackUpUntilNow.reduce(
      (acc, val) => {
        return val.addToMatchTime ? acc + val.addToMatchTime : acc;
      },
      0
    );
    action.shotNumberInThisAttack = action.shot
      ? actionsInThisAttackUpUntilNow.reduce((acc, val) => {
          return val.shot ? acc + 1 : acc;
        }, 0)
      : null;
    action.lastShotAttackTime = action.shot
      ? actionsInThisAttackUpUntilNow.reduce((acc, val) => {
          return val.shot && val.actionIndex !== action.actionIndex
            ? val.currentAttackTime
            : acc;
        }, action.matchTime - currentAttackStartTime)
      : null;
    action.matchTimeSinceLastShot = action.shot
      ? action.shotNumberInThisAttack > 1
        ? action.currentAttackTime - action.lastShotAttackTime
        : action.currentAttackTime
      : null;

    await action.save();
  }
  return { actions, match, players };
};

const updateMatchSummaryAndPlaylistInformation = async ({
  matchId,
  actions,
  match,
}) => {
  const playlistInformation = [];
  const summary = [];
  const mongoTeams = await Teams.find(
    { matchId },
    {
      teamId: 1,
      teamName: 1,
      wkTeamId: 1,
      matchId: 1,
    }
  );
  const teams = mongoTeams.map((t) => t.toObject());

  for (const team of teams) {
    const teamId = team.teamId;
    const teamAttackIndexes = actions.reduce((acc, val) => {
      if (
        val.attackTeamId === teamId &&
        val.lastActionOfAttack &&
        !acc.includes(val.attackIndex)
      ) {
        acc.push(val.attackIndex);
      }
      return acc;
    }, []);

    const teamDefenceIndexes = actions.reduce((acc, val) => {
      if (
        val.defenceTeamId === teamId &&
        val.lastActionOfAttack &&
        !acc.includes(val.attackIndex)
      ) {
        acc.push(val.attackIndex);
      }
      return acc;
    }, []);

    const timeInAttack = actions.reduce((acc, val) => {
      return teamAttackIndexes.includes(val.attackIndex)
        ? acc + val.addToMatchTime
        : acc;
    }, 0);

    const timeInDefence = actions.reduce((acc, val) => {
      return teamDefenceIndexes.includes(val.attackIndex)
        ? acc + val.addToMatchTime
        : acc;
    }, 0);

    const attackIndexesWithGoals = actions.reduce((acc, val) => {
      if (val.goal && val.attackTeamId === teamId) {
        acc.push(val.attackIndex);
      }
      return acc;
    }, []);

    const defenceIndexesWithGoals = actions.reduce((acc, val) => {
      if (val.goal && val.defenceTeamId === teamId) {
        acc.push(val.attackIndex);
      }
      return acc;
    }, []);

    const timeInAttackWithGoals = actions.reduce((acc, val) => {
      return attackIndexesWithGoals.includes(val.attackIndex)
        ? acc + val.addToMatchTime
        : acc;
    }, 0);

    const timeInDefenceWithGoals = actions.reduce((acc, val) => {
      return defenceIndexesWithGoals.includes(val.attackIndex)
        ? acc + val.addToMatchTime
        : acc;
    }, 0);

    const numberOfShots = actions.reduce((acc, val) => {
      return val.attackTeamId === teamId &&
        val.shot &&
        val.whistleType !== "penalty"
        ? acc + 1
        : acc;
    }, 0);

    const numberOfGoals = actions.reduce((acc, val) => {
      return val.attackTeamId === teamId && val.goal ? acc + 1 : acc;
    }, 0);

    const numberOfGoalsAgainst = actions.reduce((acc, val) => {
      return val.attackTeamId !== teamId && val.goal ? acc + 1 : acc;
    }, 0);

    const matchTime = actions.reduce((acc, val) => {
      return val.addToMatchTime ? acc + val.addToMatchTime : acc;
    }, 0);

    const matchStartedActionTime = actions.reduce((acc, val) => {
      return !acc && val.startPeriod ? val.createdAt : acc;
    }, null);

    const matchEndedActionTime = actions.reduce((acc, val) => {
      return val.endOfPeriod ? val.createdAt : acc;
    }, null);

    playlistInformation.push({
      matchId,
      teamId,
      wkTeamId: team.wkTeamId,
      numberOfAttacks: teamAttackIndexes.length,
      numberOfDefences: teamDefenceIndexes.length,
      timeInAttack,
      timeInDefence,
      timeInAttackWithGoals,
      timeInDefenceWithGoals,
      numberOfShots,
      numberOfGoals,
      numberOfGoalsAgainst,
      teamAttackIndexes,
      teamDefenceIndexes,
      matchTime,
      videoTime: matchEndedActionTime - matchStartedActionTime,
      competitionId: match.competitionId,
    });
  }
  const summaryTeams = [
    teams.find((t) => t.teamId === match.homeTeamId),
    teams.find((t) => t.teamId === match.awayTeamId),
  ];
  const updatedTeams = getUpdatedTeams({ teams: summaryTeams, actions });
  summary.push(...updatedTeams);

  let changesOfLead = 0;
  let currentLeadTeamRole;
  actions
    .filter((a) => a.goal)
    .forEach((a) => {
      const leadTeamRole =
        a.homeScore > a.awayScore
          ? "home"
          : a.homeScore < a.awayScore
          ? "away"
          : null;
      if (leadTeamRole !== currentLeadTeamRole) {
        changesOfLead++;
      }
      currentLeadTeamRole = leadTeamRole;
    });

  const homeScore = actions
    .filter((a) => a.attackTeamId === match.homeTeamId)
    .reduce((acc, val) => {
      return val.goal ? acc + 1 : acc;
    }, 0);
  const awayScore = actions
    .filter((a) => a.attackTeamId === match.awayTeamId)
    .reduce((acc, val) => {
      return val.goal ? acc + 1 : acc;
    }, 0);

  await Matches.findOneAndUpdate(
    { _id: match._id },
    {
      $set: {
        playlistInformation,
        homeScore,
        awayScore,
        totalScore: homeScore + awayScore,
        changesOfLead,
        summary,
      },
    }
  );
  return { teams };
};

const createNewUniquePlayers = async ({ actions, players, teams, match }) => {
  const competition = await WkCompetitions.findOne({
    competitionId: match.competitionId,
  });
  for (const player of players) {
    const team = teams.find((t) => t.teamId === player.teamId);
    const checkUniquePlayer = await UniquePlayers.findOne({
      wkPlayerId: player.clonePlayerId,
      wkTeamId: player.wkTeamId,
    });
    if (!checkUniquePlayer) {
      const played =
        ["A", "D"].includes(player.startingPosition.substring(4, 5)) ||
        !!actions.find((a) => a.playerInId === player.playerId);
      if (played) {
        const uniquePlayerObject = createNewUniquePlayerObject({
          player,
          competition,
          team,
        });
        await UniquePlayers.create(uniquePlayerObject);
      }
    }
  }
};

const processUniquePlayers = async ({ matchId, actions, match }) => {
  const wkPlayerIds = await Players.find({ matchId }).distinct("clonePlayerId");
  const uniquePlayers = await UniquePlayers.find({
    wkPlayerId: { $in: wkPlayerIds },
  });
  for (const player of uniquePlayers) {
    const allMatchingPlayers = await UniquePlayers.find({
      playerUrl: player.playerUrl,
    }).sort({ leagueId: -1 });

    const matchingPlayers = allMatchingPlayers.reduce((acc, val) => {
      acc.push({
        uniquePlayerId: val.uniquePlayerId,
        wkTeamId: val.wkTeamId,
        competitionId: val.competitionId,
        wkPlayerId: val.wkPlayerId,
      });
      return acc;
    }, []);

    const uniquePlayerIds = matchingPlayers.map((p) => p.uniquePlayerId);

    const playerIds = await Players.find({
      clonePlayerId: { $in: matchingPlayers.map((p) => p.wkPlayerId) },
    }).distinct("playerId");

    for (const uniquePlayerId of uniquePlayerIds) {
      const primary = uniquePlayerIds.indexOf(uniquePlayerId) === 0;
      await UniquePlayers.findOneAndUpdate(
        { uniquePlayerId: uniquePlayerId },
        {
          $set: {
            uniquePlayerIds,
            playerIds,
            wkCloneTeamIds: matchingPlayers.map((p) => p.wkTeamId),
            wkPlayerIds: matchingPlayers.map((p) => p.wkPlayerId),
            competitionIds: matchingPlayers
              .map((p) => p.wkCompetitionId)
              .reduce((acc, val) => {
                return acc.includes(val) ? acc : [...acc, val];
              }, []),
            primary: primary,
          },
        }
      );
    }
  }

  const updatedUniquePlayers = await UniquePlayers.find({
    uniquePlayerId: { $in: uniquePlayers.map((p) => p.uniquePlayerId) },
  });

  await updateUniquePlayers({ updatedUniquePlayers, matchId, actions, match });
};

const updateUniquePlayers = async ({
  updatedUniquePlayers: uniquePlayers,
  matchId,
  actions,
  match,
}) => {
  for (const player of uniquePlayers) {
    let matchesStats = player.matchesStats;
    const playerObject = await Players.findOne({
      matchId,
      clonePlayerId: player.wkPlayerId,
    });
    const played =
      ["A", "D"].includes(playerObject.startingPosition.substring(4, 5)) ||
      !!actions.find((a) => a.playerInId === playerObject.playerId);

    if (played) {
      const divisionStats = getPlayerDivisionMatchStats({
        wkPlayerId: playerObject.clonePlayerId,
        actions,
      });
      const matchStats = {
        playerId: playerObject.playerId,
        matchId,
        wkPlayerId: player.wkPlayerId,
        wkTeamId: playerObject.wkTeamId,
        competitionId: match.competitionId,
        goals: actions.reduce((acc, val) => {
          return val.shootingPlayerId === playerObject.playerId && val.goal
            ? acc + 1
            : acc;
        }, 0),
        shots: actions.reduce((acc, val) => {
          return val.shootingPlayerId === playerObject.playerId &&
            val.shot &&
            val.whistleType !== "penalty"
            ? acc + 1
            : acc;
        }, 0),
        assists: actions.reduce((acc, val) => {
          return val.assistPlayerId === playerObject.playerId && val.goal
            ? acc + 1
            : acc;
        }, 0),
        offensiveRetentions: actions.reduce((acc, val) => {
          return val.collectPlayerId === playerObject.playerId &&
            val.attackTeamId === playerObject.teamId &&
            val.shot
            ? acc + 1
            : acc;
        }, 0),
        defensiveRetentions: actions.reduce((acc, val) => {
          return val.collectPlayerId === playerObject.playerId &&
            val.attackTeamId !== playerObject.teamId &&
            val.shot
            ? acc + 1
            : acc;
        }, 0),
        ...divisionStats,
      };

      matchesStats = [
        ...matchesStats.filter((m) => m.matchId !== matchId),
        matchStats,
      ];
    }
    player.matchesStats = matchesStats;
  }

  const playersToUpdate = uniquePlayers;
  for (const player of uniquePlayers) {
    if (player.matchesStats.find((m) => m.matchId === matchId)) {
      const otherPlayer = await UniquePlayers.findOne({
        uniquePlayerIds: player.uniquePlayerId,
        uniquePlayerId: { $ne: player.uniquePlayerId },
      });
      if (otherPlayer) {
        const allMatchesStats = [
          ...player.matchesStats,
          ...otherPlayer.matchesStats,
        ].reduce((acc, val) => {
          if (!acc.find((a) => a.matchId === val.matchId)) {
            acc.push(val);
          }
          return acc;
        }, []);
        otherPlayer.matchesStats = allMatchesStats;
        player.matchesStats = allMatchesStats;
        if (
          !playersToUpdate.find(
            (p) => p.uniquePlayerId === otherPlayer.uniquePlayerId
          )
        ) {
          playersToUpdate.push(otherPlayer);
        }
      }
    }
  }

  for (const player of playersToUpdate) {
    player.numberOfMatches = player.matchesStats.length;
    player.totalGoals = player.matchesStats.reduce((acc, val) => {
      return acc + val.goals;
    }, 0);
    player.totalShots = player.matchesStats.reduce((acc, val) => {
      return acc + val.shots;
    }, 0);
    player.shotPercentage = player.totalShots
      ? player.totalGoals / player.totalShots
      : null;
    player.totalRetentions = player.matchesStats.reduce((acc, val) => {
      return acc + val.offensiveRetentions + val.defensiveRetentions;
    }, 0);
    player.totalAssists = player.matchesStats.reduce((acc, val) => {
      return acc + val.assists;
    }, 0);
    player.competitionIds = player.matchesStats.reduce((acc, val) => {
      return acc.includes(val.competitionId)
        ? acc
        : [...acc, val.competitionId];
    }, []);
    player.numberOfAttacks = player.matchesStats.reduce((acc, val) => {
      return val.numberOfAttacks + acc;
    }, 0);

    await player.save();
  }
};

const updateWkTeamsAfterMatch = async ({ match, actions, teams }) => {
  const wkTeams = await WkTeams.find({
    teamId: { $in: [match.wkHomeTeamId, match.wkAwayTeamId] },
  });
  for (const wkTeam of wkTeams) {
    const teamId = teams.reduce((acc, val) => {
      return val.wkTeamId === wkTeam.teamId ? val.teamId : acc;
    }, null);
    const teamActions = actions.filter((a) => a.attackTeamId === teamId);
    const dataStats = createDataStats({ actions: teamActions });
    const goals = actions.reduce((acc, val) => {
      return val.teamId === teamId && val.goal ? acc + 1 : acc;
    }, 0);
    const shots = actions.reduce((acc, val) => {
      return val.teamId === teamId && val.shot && val.whistleType !== "penalty"
        ? acc + 1
        : acc;
    }, 0);
    const goalsAgainst = actions.reduce((acc, val) => {
      return val.teamId !== teamId && val.goal ? acc + 1 : acc;
    }, 0);
    const attacks = actions.reduce((acc, val) => {
      return val.attackTeamId === teamId && val.lastActionOfAttack
        ? acc + 1
        : acc;
    }, 0);
    const newMatchStats = {
      matchId: match.matchId,
      competitionId: match.competitionId,
      goals,
      goalsAgainst,
      shots,
      attacks,
      win: goals > goalsAgainst ? 1 : 0,
      loss: goals < goalsAgainst ? 1 : 0,
      draw: goals === goalsAgainst ? 1 : 0,
    };
    wkTeam.matchesStats = [
      ...wkTeam.matchesStats.filter((m) => m.matchId !== match.matchId),
      newMatchStats,
    ];
    wkTeam.playlistInformation = [
      ...wkTeam.playlistInformation.filter((m) => m.matchId !== match.matchId),
      match.playlistInformation.find((t) => t.wkTeamId === wkTeam.teamId),
    ];
    wkTeam.teamStats = sumObjectsByKey(wkTeam.teamStats, dataStats);
    wkTeam.goals = wkTeam.matchesStats.reduce((acc, val) => {
      return acc + val.goals;
    }, 0);
    wkTeam.shots = wkTeam.matchesStats.reduce((acc, val) => {
      return acc + val.shots;
    }, 0);
    wkTeam.attacks = wkTeam.matchesStats.reduce((acc, val) => {
      return acc + val.attacks;
    }, 0);
    wkTeam.attackSuccess = wkTeam.attacks
      ? wkTeam.goals / wkTeam.attacks
      : null;
    wkTeam.shotPercentage = wkTeam.shots ? wkTeam.goals / wkTeam.shots : null;
    wkTeam.matches = wkTeam.matchesStats.length;

    const currentCompetitionStats = wkTeam.teamCompetitionStats.find(
      (s) => s.competitionId === match.competitionId
    );

    if (currentCompetitionStats) {
      const newCompetitionStats = wkTeam.teamCompetitionStats.map((stats) => {
        if (stats.competitionId === match.competitionId) {
          return {
            competitionId: match.competitionId,
            teamStats: sumObjectsByKey(
              currentCompetitionStats.teamStats,
              dataStats
            ),
          };
        } else {
          return stats;
        }
      });
      wkTeam.teamCompetitionStats = newCompetitionStats;
    } else {
      wkTeam.teamCompetitionStats.push({
        competitionId: match.competitionId,
        teamStats: dataStats,
      });
    }
    await wkTeam.save();
  }
};

const getDivisionsWithMatchStats = ({ actions, matchId }) => {
  const divisionObjects = [];
  const divisionIds = actions.reduce((acc, val) => {
    if (!acc.includes(val.attackDivisionId)) {
      acc.push(val.attackDivisionId);
    }
    if (!acc.includes(val.defenceDivisionId)) {
      acc.push(val.defenceDivisionId);
    }
    return acc;
  }, []);
  for (const divisionId of divisionIds) {
    const matchStats = { divisionId, matchId };
    matchStats.goalsScored = actions.reduce((acc, val) => {
      return val.attackDivisionId === divisionId && val.goal ? acc + 1 : acc;
    }, 0);
    matchStats.shotsTaken = actions.reduce((acc, val) => {
      return val.attackDivisionId === divisionId && val.shot ? acc + 1 : acc;
    }, 0);
    matchStats.goalsConceded = actions.reduce((acc, val) => {
      return val.defenceDivisionId === divisionId && val.goal ? acc + 1 : acc;
    }, 0);
    matchStats.shotsAgainst = actions.reduce((acc, val) => {
      return val.defenceDivisionId === divisionId && val.shot ? acc + 1 : acc;
    }, 0);
    matchStats.numberOfAttacks = actions.reduce((acc, val) => {
      return val.attackDivisionId === divisionId && val.lastActionOfAttack
        ? acc + 1
        : acc;
    }, 0);
    matchStats.numberOfDefences = actions.reduce((acc, val) => {
      return val.defenceDivisionId === divisionId && val.lastActionOfAttack
        ? acc + 1
        : acc;
    }, 0);
    matchStats.numberOfOffensiveRetentions = actions.reduce((acc, val) => {
      return val.attackDivisionId === divisionId &&
        val.shot &&
        !val.goal &&
        val.shotPossessionFinal === "retained"
        ? acc + 1
        : acc;
    }, 0);
    divisionObjects.push(matchStats);
  }

  return divisionObjects;
};

const updateMatchDivisions = async ({ match, actions }) => {
  const divisionsMatchStats = getDivisionsWithMatchStats({
    actions,
    matchId: match.matchId,
  });

  for (const divisionObject of divisionsMatchStats) {
    const { divisionId } = divisionObject;
    const division = await Divisions.findOne({ divisionId });
    if (division) {
      division.matchesStats = [
        ...division.matchesStats.filter((m) => m.matchId !== match.matchId),
        divisionObject,
      ];
      await division.save();
    } else {
      const wkPlayerIds = divisionId.split("-").map((id) => parseInt(id));
      const teamId = actions.reduce(
        (acc, val) =>
          !acc && val.attackDivisionId === divisionId
            ? val.attackTeamId
            : val.defenceDivisionId === divisionId
            ? val.defenceTeamId
            : acc,
        null
      );
      const wkTeamId =
        match.homeTeamId === teamId ? match.wkHomeTeamId : match.wkAwayTeamId;
      await Divisions.create({
        divisionId,
        wkTeamId,
        wkPlayerIds,
        matchesStats: [divisionObject],
      });
    }
  }
};

const updateLeagueFromMatch = async ({ matchId, actions }) => {
  const savedMatch = await Matches.findOne(
    { matchId },
    {
      competitionId: 1,
      matchId: 1,
      homeTeam: 1,
      awayTeam: 1,
      homeTeamId: 1,
      awayTeamId: 1,
      matchDate: 1,
      matchLength: 1,
      homeScore: 1,
      awayScore: 1,
      summary: 1,
      leagueId: 1,
    }
  );
  const league = await Leagues.findOne({ leagueId: savedMatch.leagueId });
  const dataStats = createDataStats({ actions });
  league.matches = [
    ...league.matches.filter((m) => m.matchId !== matchId),
    { ...savedMatch, dataStats },
  ];
  league.leagueStats = sumObjectsByKey(league.matches);
  const currentCompetitionStats = league.competitionsStats.find(
    (s) => s.competitionId === savedMatch.competitionId
  );

  if (currentCompetitionStats) {
    const newCompetitionStats = league.competitionsStats.map(
      (competitionStats) => {
        if (competitionStats.competitionId === savedMatch.competitionId) {
          return {
            competitionId: savedMatch.competitionId,
            competitionStats: sumObjectsByKey(
              currentCompetitionStats.competitionStats,
              dataStats
            ),
          };
        } else {
          return competitionStats;
        }
      }
    );
    league.competitionsStats = newCompetitionStats;
  } else {
    league.competitionsStats.push({
      competitionId: savedMatch.competitionId,
      competitionStats: dataStats,
    });
  }

  if (league.leagueStats) {
    league.leagueStats = sumObjectsByKey(league.leagueStats, dataStats);
  } else {
    league.leagueStats = dataStats;
  }

  await Leagues.replaceOne({ _id: league._id }, league);
};

const newProcessDataAfterMatchComplete = async ({ matchId }) => {
  try {
    console.info("addDetailToMatchActions update 1");
    const { actions, players, match } = await addDetailToMatchActions({
      matchId,
    });

    if (!match) {
      throw new Error("Could not find matchId", matchId);
    }

    console.info("updateMatchSummaryAndPlaylistInformation update 2");
    const { teams } = await updateMatchSummaryAndPlaylistInformation({
      matchId,
      actions,
      match,
    });

    console.info("createNewUniquePlayers update 3");
    await createNewUniquePlayers({ actions, players, teams, match });

    console.info("processUniquePlayers update 4");
    await processUniquePlayers({ matchId, actions, match });

    console.info("updateWkTeamsAfterMatch update 5");
    await updateWkTeamsAfterMatch({ match, actions, teams });

    console.info("updateMatchDivisions update 6");
    await updateMatchDivisions({ match, actions });

    console.info("updateLeagueFromMatch update 7");
    await updateLeagueFromMatch({ matchId, actions });

    match.statsUpdatedAfterMatch = true;
    await match.save();

    await WkMatches.findOneAndUpdate(
      { matchId: match.wkMatchId },
      {
        $set: {
          statsUpdatedAfterMatch: true,
        },
      }
    );
    return match;
  } catch (err) {
    return { error: err };
  }
};

const getMatchPlaylistInformation = ({ match, actions, teams }) => {
  const playlistInformation = [];
  for (const team of teams) {
    const teamId = team.teamId;
    const teamAttackIndexes = actions.reduce((acc, val) => {
      if (
        val.attackTeamId === teamId &&
        val.lastActionOfAttack &&
        !acc.includes(val.attackIndex)
      ) {
        acc.push(val.attackIndex);
      }
      return acc;
    }, []);

    const teamDefenceIndexes = actions.reduce((acc, val) => {
      if (
        val.defenceTeamId === teamId &&
        val.lastActionOfAttack &&
        !acc.includes(val.attackIndex)
      ) {
        acc.push(val.attackIndex);
      }
      return acc;
    }, []);

    const timeInAttack = actions.reduce((acc, val) => {
      return teamAttackIndexes.includes(val.attackIndex)
        ? acc + val.addToMatchTime
        : acc;
    }, 0);

    const timeInDefence = actions.reduce((acc, val) => {
      return teamDefenceIndexes.includes(val.attackIndex)
        ? acc + val.addToMatchTime
        : acc;
    }, 0);

    const attackIndexesWithGoals = actions.reduce((acc, val) => {
      if (val.goal && val.attackTeamId === teamId) {
        acc.push(val.attackIndex);
      }
      return acc;
    }, []);

    const defenceIndexesWithGoals = actions.reduce((acc, val) => {
      if (val.goal && val.defenceTeamId === teamId) {
        acc.push(val.attackIndex);
      }
      return acc;
    }, []);

    const timeInAttackWithGoals = actions.reduce((acc, val) => {
      return attackIndexesWithGoals.includes(val.attackIndex)
        ? acc + val.addToMatchTime
        : acc;
    }, 0);

    const timeInDefenceWithGoals = actions.reduce((acc, val) => {
      return defenceIndexesWithGoals.includes(val.attackIndex)
        ? acc + val.addToMatchTime
        : acc;
    }, 0);

    const numberOfShots = actions.reduce((acc, val) => {
      return val.attackTeamId === teamId &&
        val.shot &&
        val.whistleType !== "penalty"
        ? acc + 1
        : acc;
    }, 0);

    const numberOfGoals = actions.reduce((acc, val) => {
      return val.attackTeamId === teamId && val.goal ? acc + 1 : acc;
    }, 0);

    const numberOfGoalsAgainst = actions.reduce((acc, val) => {
      return val.attackTeamId !== teamId && val.goal ? acc + 1 : acc;
    }, 0);

    const matchTime = actions.reduce((acc, val) => {
      return val.addToMatchTime ? acc + val.addToMatchTime : acc;
    }, 0);

    const matchStartedActionTime = actions.reduce((acc, val) => {
      return !acc && val.startPeriod ? val.createdAt : acc;
    }, null);

    const matchEndedActionTime = actions.reduce((acc, val) => {
      return val.endOfPeriod ? val.createdAt : acc;
    }, null);

    playlistInformation.push({
      matchId: match.matchId,
      teamId,
      wkTeamId: team.wkTeamId,
      numberOfAttacks: teamAttackIndexes.length,
      numberOfDefences: teamDefenceIndexes.length,
      timeInAttack,
      timeInDefence,
      timeInAttackWithGoals,
      timeInDefenceWithGoals,
      numberOfShots,
      numberOfGoals,
      numberOfGoalsAgainst,
      teamAttackIndexes,
      teamDefenceIndexes,
      matchTime,
      videoTime: matchEndedActionTime - matchStartedActionTime,
      competitionId: match.competitionId,
    });
  }
  return playlistInformation;
};

module.exports = {
  newProcessDataAfterMatchComplete,
  getMatchPlaylistInformation,
};

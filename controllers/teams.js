const WkTeams = require("../models/wk/wkTeams");
const UniquePlayers = require("../models/uniquePlayers");
const Matches = require("../models/matches");
const WkCompetitions = require("../models/wk/wkCompetitions");
const WkHistoricalWKCMatches = require("../models/wk/wkHistoricalWKCMatches");
const WkMatches = require("../models/wk/wkMatches");
const Divisions = require("../models/divisions");
const Leagues = require("../models/leagues");
const Teams = require("../models/teams");
const Actions = require("../models/actions");
const Players = require("../models/players");

const { getCompetitionPlayers } = require("./players");

const getAllTeams = async () => {
  const wkTeams = await WkTeams.find(
    { matches: { $gt: 0 } },
    {
      _id: 0,
    }
  );

  return { teams: wkTeams };
};

const getTeamDataFromTeamUrl = async (teamUrl) => {
  const teamData = {};
  const wkTeam = await WkTeams.findOne({
    teamUrl,
  });

  if (!wkTeam) return { error: "cannot find team" };
  const wkTeamId = wkTeam.wkTeamId;

  teamData.wkTeam = wkTeam;

  const players = await UniquePlayers.find({ wkTeamId });
  const teamPlayers = JSON.parse(JSON.stringify(players)).map((player) => {
    player.wkCloneTeamIds = player.wkCloneTeamIds.filter(
      (id) => id === wkTeamId
    );
    player.matchesStats = player.matchesStats.filter(
      (m) => m.wkTeamId === wkTeamId
    );
    return player;
  });

  teamData.players = teamPlayers
    .map((player) => {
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
      return player;
    })
    .filter((p) => p.numberOfMatches);

  teamData.matches = await Matches.find(
    {
      $or: [{ wkHomeTeamId: wkTeamId }, { wkAwayTeamId: wkTeamId }],
      matchComplete: true,
    },
    {
      _id: 0,
      __v: 0,
      deleteFlag: 0,
      keyboardConfig: 0,
      captureSummary: 0,
      colours: 0,
      capturedMatches: 0,
      captureAttacks: 0,
      captureRealTime: 0,
      captureWhistles: 0,
      captureBothTeams: 0,
      captureFromVideo: 0,
      configLevel: 0,
      manualMatch: 0,
    }
  );
  teamData.divisions = await Divisions.find({
    wkTeamId: wkTeamId,
  });
  const opponentWkTeamIds = teamData.matches.reduce((acc, val) => {
    if (!acc.includes(val.wkHomeTeamId)) {
      acc.push(val.wkHomeTeamId);
    }
    if (!acc.includes(val.wkAwayTeamId)) {
      acc.push(val.wkAwayTeamId);
    }
    return acc;
  }, []);
  const teams = await WkTeams.find({ wkTeamId: { $in: opponentWkTeamIds } });
  const competitions = await WkCompetitions.find(
    { competitionId: { $in: teamData.matches.map((m) => m.competitionId) } },
    {
      competitionId: 1,
      leagueLogo: 1,
      logo: 1,
      colour: 1,
      competitionTitle: 1,
      competitionName: 1,
      competitionDescription: 1,
      logoType: 1,
      logoIdentifier: 1,
      logoDimensions: 1,
    }
  );
  return { teamData, competitions, teams };
};

const getTeamsExplorerData = async () => {
  const wkTeams = await WkTeams.find({ matches: { $gt: 0 } });
  const competitions = await WkCompetitions.find(
    {},
    {
      competitionId: 1,
      leagueId: 1,
      leagueLogo: 1,
      colour: 1,
      textColour: 1,
      competitionName: 1,
      competitionTitle: 1,
      logo: 1,
      logoType: 1,
      logoIdentifier: 1,
      logoDimensions: 1,
    }
  );
  const leagues = await Leagues.find(
    {},
    {
      leagueId: 1,
      label: 1,
      logo: 1,
      colour: 1,
      leagueStats: 1,
      active: 1,
      matches: 1,
      logoType: 1,
      logoIdentifier: 1,
      logoDimensions: 1,
    }
  );

  return { teams: wkTeams, competitions, leagues };
};

const getTeamData = async (wkTeamId, competitionId) => {
  const teamObjects = competitionId
    ? await Teams.find({ wkTeamId, competitionId })
    : await Teams.find({ wkTeamId });
  const teamData = {};
  teamData.wkTeam = await WkTeams.findOne({ wkTeamId });
  if (competitionId) {
    teamData.wkTeam.teamStats = teamData.wkTeam.teamCompetitionStats.reduce(
      (acc, val) => {
        return val.competitionId === competitionId ? val.teamStats : acc;
      },
      null
    );
    const competitionPlayers = await getCompetitionPlayers({
      competitionId,
      wkTeamId,
    });
    if (competitionPlayers) {
      teamData.players = competitionPlayers.players;
    }
  } else {
    const players = competitionId
      ? await UniquePlayers.find({ wkTeamId, competitionIds: competitionId })
      : await UniquePlayers.find({ wkTeamId });
    const teamPlayers = JSON.parse(JSON.stringify(players)).map((player) => {
      player.wkCloneTeamIds = player.wkCloneTeamIds.filter(
        (id) => id === wkTeamId
      );
      player.matchesStats = player.matchesStats.filter(
        (m) => m.wkTeamId === wkTeamId
      );
      return player;
    });

    teamData.players = teamPlayers
      .map((player) => {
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
        return player;
      })
      .filter((p) => p.numberOfMatches);
  }

  teamData.matches = await Matches.find(
    {
      matchId: { $in: teamObjects.map((t) => t.matchId) },
      matchComplete: true,
    },
    {
      _id: 0,
      __v: 0,
      deleteFlag: 0,
      keyboardConfig: 0,
      captureSummary: 0,
      colours: 0,
      capturedMatches: 0,
      captureAttacks: 0,
      captureRealTime: 0,
      captureWhistles: 0,
      captureBothTeams: 0,
      captureFromVideo: 0,
      configLevel: 0,
      manualMatch: 0,
    }
  );
  teamData.divisions = competitionId
    ? await Divisions.find({
        wkTeamId: wkTeamId,
        competitionId,
      })
    : await Divisions.find({
        wkTeamId: wkTeamId,
      });
  return teamData;
};

const getTeamPlaylistData = async ({
  wkTeamId,
  returnDefenceActions = false,
}) => {
  const teamObjects = await Teams.find({ wkTeamId });
  const data = {};
  data.wkTeam = await WkTeams.findOne({ wkTeamId });

  data.matches = await Matches.find(
    {
      matchId: { $in: teamObjects.map((t) => t.matchId) },
      matchComplete: true,
    },
    {
      _id: 0,
      __v: 0,
      deleteFlag: 0,
      keyboardConfig: 0,
      captureSummary: 0,
      colours: 0,
      capturedMatches: 0,
      captureAttacks: 0,
      captureRealTime: 0,
      captureWhistles: 0,
      captureBothTeams: 0,
      captureFromVideo: 0,
      configLevel: 0,
      manualMatch: 0,
    }
  );
  const competitionIds = data.matches.reduce((acc, val) => {
    if (!acc.includes(val.competitionId)) {
      acc.push(val.competitionId);
    }
    return acc;
  }, []);
  data.matches.playerLookUp = [];
  data.actions = [];
  data.wkTeam.playlistInformation = [];
  for (const match of data.matches) {
    const playlistInformation = match.playlistInformation.find(
      (p) => p.wkTeamId === wkTeamId
    );
    data.wkTeam.playlistInformation.push(playlistInformation);
    const teamAttackIndexes = playlistInformation.teamAttackIndexes;
    const teamDefenceIndexes = playlistInformation.teamDefenceIndexes;
    const actions = await Actions.find(
      {
        matchId: match.matchId,
        actionType: {
          $in: [
            "shot",
            "startMatch",
            "resume",
            "ballOver",
            "substitution",
            "startPeriod",
            "endPeriod",
          ],
        },
        $or: [
          {
            startAttackIndex: {
              $in: returnDefenceActions
                ? teamDefenceIndexes
                : teamAttackIndexes,
            },
          },
          {
            attackIndex: {
              $in: returnDefenceActions
                ? teamDefenceIndexes
                : teamAttackIndexes,
            },
          },
        ],
      },
      {
        actionId: 1,
        actionIndex: 1,
        startAttackIndex: 1,
        attackIndex: 1,
        actionType: 1,
        attackTeamId: 1,
        defenceTeamId: 1,
        shot: 1,
        goal: 1,
        createdAt: 1,
        matchId: 1,
        shotOutcome: 1,
        retentionOutcome: 1,
        lastActionOfAttack: 1,
        matchPeriod: 1,
        matchTimeInPeriod: 1,
        attackDivisionPlayers: 1,
        defenceDivisionPlayers: 1,
        homeScore: 1,
        awayScore: 1,
        shootingPlayerId: 1,
        assistPlayerId: 1,
        competitionId: 1,
      }
    ).sort({ actionIndex: 1 });
    data.actions.push(...actions);
    const players = await Players.find({ matchId: match.matchId });
    match.playerLookUp = players.map((player) => {
      return { playerId: player.playerId, wkPlayerId: player.clonePlayerId };
    });
  }

  data.competitions = await WkCompetitions.find(
    { competitionId: { $in: competitionIds } },
    {
      competitionId: 1,
      competitionName: 1,
      competitionTitle: 1,
      logoType: 1,
      logoDimensions: 1,
      logoIdentifier: 1,
    }
  );

  const wkTeamIds = data.matches.reduce((acc, val) => {
    if (!acc.includes(val.wkHomeTeamId)) {
      acc.push(val.wkHomeTeamId);
    }
    if (!acc.includes(val.wkAwayTeamId)) {
      acc.push(val.wkAwayTeamId);
    }
    return acc;
  }, []);

  data.teams = await WkTeams.find(
    { teamId: { $in: wkTeamIds } },
    {
      teamId: 1,
      wkTeamId: 1,
      teamName: 1,
      logoType: 1,
      logoDimensions: 1,
      logoIdentifier: 1,
    }
  );

  const allTeamPlayers = await Players.find({ wkTeamId });

  data.players = allTeamPlayers
    .reduce((acc, val) => {
      if (!acc.find((a) => a.clonePlayerId === val.clonePlayerId)) {
        acc.push(val);
      }
      return acc;
    }, [])
    .map((p) => {
      p.playerId = null;
      return p;
    });

  return data;
};

const getWkTeamData = async ({ teamUrl }) => {
  try {
    const team = await WkTeams.findOne({ teamUrl });
    if (!team) {
      throw new Error("cannot find team");
    }
    const teamId = team.teamId;
    const historicalMatches = await WkHistoricalWKCMatches.find({
      $or: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
    }).sort({ _id: -1 });
    const matches = await WkMatches.find({
      leagueId: "wk",
      competitionId: { $ne: 999 },
      $or: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
    }).sort({ matchId: 1 });
    const competitions = await WkCompetitions.find({
      competitionId: { $in: matches.map((m) => m.competitionId) },
    }).sort({ competitionId: -1 });
    const teams = await WkTeams.find({
      teamId: {
        $in: [
          ...matches.map((m) => m.homeTeamId),
          ...matches.map((m) => m.awayTeamId),
          ...historicalMatches.map((m) => m.homeTeamId),
          ...historicalMatches.map((m) => m.awayTeamId),
        ],
      },
    });

    return { matches: [...matches, ...historicalMatches], competitions, teams };
  } catch (err) {
    return { error: err.message };
  }
};

const createEnhancedShotsObject = (actions) => {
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

const getShotsInAttack = (actions, attackIndex) => {
  return actions.reduce((acc, val) => {
    return (val.attackIndex === attackIndex) & val.shot ? acc + 1 : acc;
  }, 0);
};
const getEnhancedUpdatedTeams = ({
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

const addStatsToTeams = async () => {
  const allTeams = [];
  const matches = await Matches.find({ matchComplete: true }).limit(1);
  for (const match of matches) {
    const { matchId, homeTeamId, awayTeamId } = match;
    const players = await Players.find({ matchId });
    const mongoTeams = await Teams.find({
      teamId: { $in: [homeTeamId, awayTeamId] },
    });
    const teams = mongoTeams.map((p) => p.toObject());
    const actions = await Actions.find({ matchId });
    const updatedTeams = getEnhancedUpdatedTeams({
      teams,
      actions,
      malePlayerIds: players
        .filter((p) => p.playerGender === "male")
        .map((p) => p.playerId),
      femalePlayerIds: players
        .filter((p) => p.playerGender === "female")
        .map((p) => p.playerId),
    });
    allTeams.push(...updatedTeams);
  }
  return allTeams;
};

module.exports = {
  getWkTeamData,
  getAllTeams,
  getTeamDataFromTeamUrl,
  getTeamsExplorerData,
  getTeamData,
  getTeamPlaylistData,
  addStatsToTeams,
};

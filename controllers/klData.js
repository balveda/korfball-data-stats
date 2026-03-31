const WkMatches = require("../models/wk/wkMatches");
const WkCompetitions = require("../models/wk/wkCompetitions");
const WkTeams = require("../models/wk/wkTeams");
const KlActions = require("../models/kl/rawActions");
const KlMatchPlayers = require("../models/kl/klMatchPlayers");
const KlPlayers = require("../models/kl/klPlayers");
const KlDivisions = require("../models/kl/klDivisions");
const Matches = require("../models/matches");

const getKlMatchData = async (matchId) => {
  try {
    const match = await WkMatches.findOne(
      { matchId: matchId },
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
    if (!match) {
      throw new Error(`matchId: ${matchId} not found`);
    }

    const competition = await WkCompetitions.findOne(
      {
        competitionId: match.competitionId
          ? match.competitionId
          : match.wkCompetitionId,
      },
      {
        _id: 0,
        __v: 0,
        competitionRanking: 0,
        poolRanking: 0,
        competitionTeamIds: 0,
      }
    );

    const competitionMatchIds = await WkMatches.find({
      competitionId: match.competitionId,
    }).distinct("matchId");

    const rawPlayers = await KlMatchPlayers.find(
      {
        matchId: match.matchId,
      },
      {
        _id: 0,
        __v: 0,
        deleteFlag: 0,
        goals: 0,
        totalSeconds: 0,
      }
    );

    const players = rawPlayers.map((p) => p.toObject());

    const rawTeams = await WkTeams.find(
      {
        teamId: { $in: [match.homeTeamId, match.awayTeamId] },
      },
      { _id: 0, __v: 0, deleteFlag: 0, commandsConfig: 0 }
    );
    const teams = rawTeams.map((t) => t.toObject());

    const actions = await KlActions.find(
      { matchId: matchId },
      { _id: 0, __v: 0, deleteFlag: 0 }
    ).sort({ aktienummber: 1 });
    return {
      match,
      teams: [
        teams.find((t) => t.teamId === match.homeTeamId),
        teams.find((t) => t.teamId === match.awayTeamId),
      ],
      competition,
      players,
      actions,
      competitionMatchIds: competitionMatchIds.sort((a, b) => (b > a ? -1 : 1)),
    };
  } catch (err) {
    console.error(err);
    return { error: err };
  }
};

const getKlCompetitionDivisions = async (competitionId) => {
  const divisions = await KlDivisions.find({
    competitionsStats: {
      $elemMatch: {
        competitionId,
      },
    },
  });
  const players = await KlPlayers.find();
  const teamIds = divisions
    .map((d) => d.toObject())
    .reduce(
      (acc, val) =>
        acc.includes(val.matchesStats[0].teamId)
          ? acc
          : [...acc, val.matchesStats[0].teamId],
      []
    );
  const teams = await WkTeams.find({ teamId: { $in: teamIds } });
  return { divisions, players, teams };
};

const getKlCompetitionPlayers = async (competitionId) => {
  const playerIds = await KlMatchPlayers.find({ competitionId }).distinct(
    "playerId"
  );
  const players = await KlPlayers.find({ playerId: { $in: playerIds } });
  return { players };
};

const getKlCompetitionSummary = async (competitionId) => {
  const matchIds = await WkMatches.find({ competitionId }).distinct("matchId");
  const malePlayerIds = await KlMatchPlayers.find({
    competitionId,
    playerGender: "male",
  }).distinct("playerId");
  const femalePlayerIds = await KlMatchPlayers.find({
    competitionId,
    playerGender: "female",
  }).distinct("playerId");
  const lastActions = await KlActions.aggregate(
    [
      {
        $match: {
          matchId: { $in: matchIds },
        },
      },
      {
        $sort: { matchId: 1, _id: -1 },
      },
      {
        $group: {
          _id: "$matchId",
          lastWkAction: { $first: "$$ROOT" },
        },
      },
      {
        $replaceRoot: { newRoot: "$lastWkAction" },
      },
    ],
    (err) => {
      if (err) {
        console.error(err);
      }
    }
  );
  const numberOfActions = await KlActions.count({ competitionId });
  const totalMatchTimeSeconds = lastActions.reduce(
    (acc, val) => acc + val.matchTime,
    0
  );
  const totalGoals = lastActions.reduce(
    (acc, val) => acc + val.homeScore + val.awayScore,
    0
  );
  const maleGoals = await KlActions.count({
    competitionId,
    goal: 1,
    shootingPlayerId: { $in: malePlayerIds },
  });
  const femaleGoals = await KlActions.count({
    competitionId,
    goal: 1,
    shootingPlayerId: { $in: femalePlayerIds },
  });
  const numberOfCapturedMatches = await Matches.count({
    matchComplete: true,
    public: true,
    competitionId,
  });

  const numberOfMatches = matchIds.length;

  return {
    competitionId,
    numberOfMatches,
    numberOfPlayers: malePlayerIds.length + femalePlayerIds.length,
    numberOfActions,
    totalMatchTimeSeconds,
    averageMatchTime: numberOfMatches
      ? totalMatchTimeSeconds / numberOfMatches
      : 0,
    totalGoals,
    maleGoals,
    femaleGoals,
    numberOfCapturedMatches,
  };
};

module.exports = {
  getKlMatchData,
  getKlCompetitionDivisions,
  getKlCompetitionPlayers,
  getKlCompetitionSummary,
};

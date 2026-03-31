const WkTeams = require("../models/wk/wkTeams");
const Matches = require("../models/matches");
// const Teams = require("../models/teams");
const Leagues = require("../models/leagues");
const WkMatches = require("../models/wk/wkMatches");
const WkPlayers = require("../models/wk/wkPlayers");
const WkMatchPlayers = require("../models/wk/wkMatchPlayers");
const WkCompetitions = require("../models/wk/wkCompetitions");

const getCompetitionData = async (competitionId) => {
  const competition = await WkCompetitions.findOne(
    { competitionId },
    { competition_ranking: 0 }
  );
  const matches = await WkMatches.find(
    {
      competitionId: competitionId,
    },
    { _id: 0, __v: 0, referee: 0 }
  );
  const capturedMatches = await Matches.find({
    competitionId,
  });
  for (const match of matches) {
    const capturedMatch = capturedMatches.find(
      (m) => m.wkMatchId === match.matchId
    );
    if (capturedMatch) {
      match.capturedMatch = capturedMatch;
    }
  }
  const competitionWkTeamIds = matches.reduce((acc, val) => {
    if (!acc.includes(val.homeTeamId)) {
      acc.push(val.homeTeamId);
    }
    if (!acc.includes(val.awayTeamId)) {
      acc.push(val.awayTeamId);
    }
    return acc;
  }, []);

  const teams = await WkTeams.find(
    {
      teamId: { $in: competitionWkTeamIds },
    },
    { matchesStats: 0 }
  ).sort({ teamName: 1 });

  return {
    matches,
    teams,
    competition,
  };
};

const getCompetitionPlayers = async (competitionId) => {
  const competitionPlayerIds = await WkMatchPlayers.find({
    competitionId,
  }).distinct("playerId");
  const players = await WkPlayers.find({
    playerId: { $in: competitionPlayerIds },
  });
  return {
    players: players.map((player) => {
      player.matchesStats = player.matchesStats.filter(
        (m) => m.competitionId === competitionId
      );
      return player;
    }),
  };
};

const getAllCompetitions = async ({ startIndex, endIndex }) => {
  const leagues = startIndex === 0 ? await Leagues.find() : [];
  const allCompetitions = await WkCompetitions.find({
    competitionId: { $nin: [2018, 2020] },
  }).sort({ startDate: -1 });
  const ikfCompetitions = allCompetitions
    .filter((c) => c.leagueId === "wk")
    .slice(startIndex, endIndex);
  const otherCompetitions =
    startIndex === 0 ? allCompetitions.filter((c) => c.leagueId !== "wk") : [];
  return { competitions: [...ikfCompetitions, ...otherCompetitions], leagues };
};

module.exports = {
  getCompetitionData,
  getAllCompetitions,
  getCompetitionPlayers,
};

const Matches = require("../models/matches");
const Actions = require("../models/actions");
const WkTeams = require("../models/wk/wkTeams");
const WkCompetitions = require("../models/wk/wkCompetitions");
const Leagues = require("../models/leagues");
const UniquePlayers = require("../models/uniquePlayers");

const getHomePageData = async () => {
  const matches = await Matches.find(
    {
      matchComplete: true,
      public: true,
    },
    {
      matchId: 1,
      competitionId: 1,
      matchCreated: 1,
      homeTeamId: 1,
      awayTeamId: 1,
      wkMatchId: 1,
      homeTeam: 1,
      awayTeam: 1,
      wkHomeTeamId: 1,
      wkAwayTeamId: 1,
      hasMatchImage: 1,
      youtubeThumbnail: 1,
    }
  ).sort({
    date: -1,
  });

  const teams = await WkTeams.find(
    { matches: { $gt: -1 } },
    {
      teamId: 1,
      logo: 1,
      teamNameLong: 1,
      teamName: 1,
      wkTeamId: 1,
      logoType: 1,
      logoIdentifier: 1,
      logoDimensions: 1,
    }
  );

  const featuredCompetition = await WkCompetitions.findOne(
    { showOnHomePage: true, featuredImage: { $ne: null } },
    {
      competitionId: 1,
      leagueLogo: 1,
      logo: 1,
      colour: 1,
      textColour: 1,
      competitionTitle: 1,
      competitionName: 1,
      competitionDescription: 1,
      logoType: 1,
      logoIdentifier: 1,
      logoDimensions: 1,
      useYouTubeThumbnails: 1,
      featuredImage: 1,
      featuredImageHeight: 1,
      featuredImageWidth: 1,
      startDate: 1,
      endDate: 1,
    }
  );

  const playersWithImage = await UniquePlayers.find(
    {
      primary: true,
      hasFeaturedImage: true,
    },
    { matchesStats: 0, _id: 0, __v: 0 }
  );

  const leagues = await Leagues.find({});

  const databaseSummary = await getDatabaseSummary();

  return {
    matches,
    teams,
    featuredCompetition,
    players: playersWithImage.sort(() => Math.random() - 0.5),
    leagues,
    databaseSummary,
  };
};

const getDatabaseSummary = async () => {
  const matches = await Matches.find({
    matchComplete: true,
  });
  const numberOfAttacks = matches.reduce((acc, val) => {
    return (
      acc +
      (val.summary[0] ? val.summary[0].numberOfAttacks : 0) +
      (val.summary[1] ? val.summary[1].numberOfAttacks : 0)
    );
  }, 0);
  const matchIds = matches.map((m) => m.matchId);
  const goals = await Actions.count({ matchId: { $in: matchIds }, goal: 1 });
  const shots = await Actions.count({ matchId: { $in: matchIds }, shot: 1 });
  const uniquePlayers = await UniquePlayers.countDocuments();
  const wkTeamIds = matches.reduce((acc, val) => {
    if (!acc.includes(val.wkHomeTeamId)) {
      acc.push(val.wkHomeTeamId);
    }
    if (!acc.includes(val.wkAwayTeamId)) {
      acc.push(val.wkAwayTeamId);
    }
    return acc;
  }, []);
  return {
    matchesWithStats: matches.length,
    goals,
    shots,
    uniquePlayers,
    numberOfTeams: wkTeamIds.length,
    numberOfAttacks,
  };
};

module.exports = { getHomePageData };

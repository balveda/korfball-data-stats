const Matches = require("../models/matches");
const Teams = require("../models/teams");
const WkCompetitions = require("../models/wk/wkCompetitions");
const Leagues = require("../models/leagues");

const getCompleteMatches = async ({ limit }) => {
  const matches = await Matches.find(
    {
      matchComplete: true,
    },
    {
      _id: 0,
      __v: 0,
      captureSummary: 0,
      colours: 0,
      capturedMatches: 0,
      keyboardConfig: 0,
      captureAttacks: 0,
      captureRealTime: 0,
      captureWhistles: 0,
      captureBothTeams: 0,
      captureFromVideo: 0,
      configLevel: 0,
      manualMatch: 0,
      playerLookUp: 0,
      dataURL: 0,
    }
  )
    .sort({
      matchCreated: -1,
    })
    .limit(limit ? limit : Infinity);
  const matchIds = matches.map((m) => m.matchId);

  const teams = await Teams.find(
    { matchId: { $in: matchIds } },
    {
      _id: 0,
      __v: 0,
      inputsConfig: 0,
      commandsConfig: 0,
      keyboardConfig: 0,
      previousColours: 0,
    }
  );
  const activeCompetitionIds = matches.map((m) => m.competitionId);
  const competitions = await WkCompetitions.find(
    {
      competitionId: { $in: activeCompetitionIds },
    },
    {
      competitionId: 1,
      leagueId: 1,
      leagueLogo: 1,
      colour: 1,
      textColour: 1,
      competitionName: 1,
      competitionTitle: 1,
      competitionDescription: 1,
      configuredForMatchCapture: 1,
      logoType: 1,
      logoIdentifier: 1,
      logoDimensions: 1,
      useYouTubeThumbnails: 1,
    }
  ).sort({ leagueId: 1 });
  const leagues = await Leagues.find(
    {},
    {
      leagueId: 1,
      label: 1,
      logo: 1,
      colour: 1,
      active: 1,
      logoType: 1,
      logoIdentifier: 1,
      logoDimensions: 1,
    }
  );
  return { matches, teams, competitions, leagues };
};

module.exports = {
  getCompleteMatches,
};

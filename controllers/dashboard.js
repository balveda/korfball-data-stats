const WkTeams = require("../models/wk/wkTeams");
const Matches = require("../models/matches");
const Actions = require("../models/actions");
const TagMatches = require("../models/tagMatches");
const MatchTags = require("../models/matchTags");
const Teams = require("../models/teams");
const ContactMessages = require("../models/contactMessages");
const WkCompetitions = require("../models/wk/wkCompetitions");
const WkMatches = require("../models/wk/wkMatches");
const Users = require("../models/users");
const Leagues = require("../models/leagues");

const { getCaptureSummary } = require("./match");
const {
  getAllCompetitionsFromApi,
} = require("../controllers/wkApiFunctions.js");
const {
  updateCompetitionSummary,
  getNewCompetitionMatchIdsAndDeleteChangedMatches,
} = require("./importApiData");

const {
  getCompetitionData,
  getCompetitionPlayers,
} = require("../controllers/competitions");

const getCaptureCompetitionWkData = async (competitionId, accountId) => {
  const wkCompetition = await WkCompetitions.findOne({
    competitionId: competitionId,
  });
  const wkMatches = await WkMatches.find(
    {
      competitionId: competitionId,
    },
    { _id: 0, __v: 0, referee: 0 }
  );
  const competitionWkTeamIds = wkMatches.reduce((acc, val) => {
    if (!acc.includes(val.wkHomeTeamId)) {
      acc.push(val.wkHomeTeamId);
    }
    if (!acc.includes(val.wkAwayTeamId)) {
      acc.push(val.wkAwayTeamId);
    }
    return acc;
  }, []);

  const wkTeams = await WkTeams.find({
    teamId: { $in: competitionWkTeamIds },
  }).sort({ ranking: 1 });

  for (const match of wkMatches) {
    const incompleteMatches = await Matches.find({
      wkMatchId: match.matchId,
      matchComplete: false,
      createdById: accountId,
    });

    if (incompleteMatches.length) {
      match.incompleteMatches = incompleteMatches.map((m) => m.matchId);
    }
    const publicMatches = await Matches.find({
      wkMatchId: match.matchId,
      public: true,
    });

    if (publicMatches.length) {
      match.publicMatches = publicMatches.map((m) => m.matchId);
    }
  }

  return {
    wkMatches,
    wkTeams,
    wkCompetition,
  };
};

const getAdminData = async () => {
  const contactMessages = await ContactMessages.find().sort({ _id: -1 });
  const dbUsers = await Users.find().sort({ dateOfLastLogin: -1 });

  const matches = await Matches.find();
  dbUsers.map((user) => {
    user.numberOfCompleteMatches = matches.reduce((acc, val) => {
      return val.createdById === user.accountId && val.matchComplete
        ? acc + 1
        : acc;
    }, 0);
    user.numberOfIncompleteMatches = matches.reduce((acc, val) => {
      return val.createdById === user.accountId && !val.matchComplete
        ? acc + 1
        : acc;
    }, 0);
    return user;
  });
  return { contactMessages, dbUsers };
};

const getUserCapturedMatches = async ({ dbUser }) => {
  const rawMatches =
    dbUser?.role === "admin"
      ? await Matches.find().sort({
          matchCreated: -1,
        })
      : await Matches.find({
          createdById: dbUser?.accountId,
        }).sort({
          matchCreated: -1,
        });

  const matches = JSON.parse(JSON.stringify(rawMatches));
  if (dbUser?.role === "admin") {
    for (const match of matches) {
      const user = await Users.findOne({ accountId: match.createdById });
      if (user) {
        match.createdByUsername = user.username;
      }
    }
  }
  const incompleteMatches = matches.filter((m) => !m.matchComplete);

  for (const match of incompleteMatches) {
    const actions = await Actions.find({ matchId: match.matchId });
    match.captureSummary = getCaptureSummary({ actions, match });
    const publicMatches =
      dbUser?.role === "admin"
        ? await Matches.find({
            wkMatchId: match.wkMatchId,
            public: true,
            matchComplete: true,
          })
        : await Matches.find({
            wkMatchId: match.wkMatchId,
            public: true,
            matchComplete: true,
            createdById: dbUser?.accountId,
          });
    if (publicMatches.length) {
      match.publicMatches = publicMatches.map((m) => m.matchId);
    }
  }

  const matchIds = matches.map((m) => m.matchId);
  const teams = await Teams.find(
    { matchId: { $in: matchIds } },
    { _id: 0, __v: 0, inputsConfig: 0, commandsConfig: 0 }
  );
  const competitionIds = matches.reduce(
    (acc, val) => (acc.includes(val.competitionId) ? acc : [...acc, val]),
    []
  );
  const competitions = await WkCompetitions.find({
    competitionsId: { $in: competitionIds },
  });

  return { capturedMatches: matches, capturedTeams: teams, competitions };
};

const getUserTagMatches = async ({ dbUser }) => {
  const tagMatches =
    dbUser?.role === "admin"
      ? await TagMatches.find().sort({
          matchCreated: -1,
        })
      : await TagMatches.find({
          taggedById: dbUser?.accountId,
        }).sort({
          matchCreated: -1,
        });

  for (const match of tagMatches) {
    const matchTags = await MatchTags.find({ matchId: match.matchId });
    match.tagSummary = { numberOfTags: matchTags.length };
  }

  const matchIds = tagMatches.map((m) => m.matchId);
  const tagTeams = await Teams.find(
    { matchId: { $in: matchIds } },
    { _id: 0, __v: 0, inputsConfig: 0, commandsConfig: 0 }
  );

  return { tagMatches, tagTeams };
};

const getCaptureCompetitions = async () => {
  const competitions = await WkCompetitions.find().sort({ _id: -1 });
  const wkMatches = await WkMatches.find({
    competitionId: { $in: competitions.map((c) => c.competitionId) },
    videoURL: { $ne: null },
  });
  const wkTeamIds = wkMatches.reduce((acc, val) => {
    if (!acc.includes(val.homeTeamId)) {
      acc.push(val.homeTeamId);
    }
    if (!acc.includes(val.awayTeamId)) {
      acc.push(val.awayTeamId);
    }
    return acc;
  }, []);
  const wkTeams = await WkTeams.find(
    { teamId: { $in: wkTeamIds } },
    {
      teamId: 1,
      teamName: 1,
      logo: 1,
      logoType: 1,
      logoIdentifier: 1,
      logoDimensions: 1,
    }
  ).sort({ teamName: 1 });

  return { competitions, wkTeams };
};

const getAvailableToCaptureMatchesByCompetition = async () => {
  const competitions = await WkCompetitions.find();
  for (const competition of competitions) {
    const competitionMatches = await WkMatches.find({
      competitionId: competition.competitionId,
      videoURL: { $ne: null },
    });
    competition.numberOfAvailableMatches = competitionMatches.length;
  }
  return competitions.filter((c) => c.numberOfAvailableMatches);
};

const getManageCompetitionsData = async () => {
  const leagues = await Leagues.find();
  const competitions = await WkCompetitions.find().sort({ startDate: -1 });
  return { competitions, leagues };
};

const getNewCompetitionsAndSave = async () => {
  let newCompetitionSaved = false;
  const wkCompetitions = await getAllCompetitionsFromApi();
  for (const wkCompetition of wkCompetitions) {
    const isAlreadyImported = await WkCompetitions.findOne({
      competitionId: wkCompetition.ID,
    });
    if (!isAlreadyImported) {
      newCompetitionSaved = true;
      await WkCompetitions.create({
        ...wkCompetition,
        competitionId: wkCompetition.ID,
        startDate: wkCompetition.start_date,
        endDate: wkCompetition.end_date,
        location: wkCompetition.country,
        competitionRanking: wkCompetition.competition_ranking.map((r) => {
          r.teamId = r.team_id;
          return r;
        }),
        poolRanking: [].concat.apply([], wkCompetition.pool_ranking),
        leagueId: "wk",
        newImport: true,
        competitionSummary: {
          numberOfMatches: 0,
          numberOfPlayers: 0,
          totalGoals: 0,
        },
      });
    }
  }
  return { newCompetitionSaved };
};

const saveCompetition = async (competition) => {
  try {
    const saved = await WkCompetitions.findOneAndReplace(
      {
        competitionId: competition.competitionId,
      },
      competition,
      { upsert: true, returnDocument: "after" }
    );
    return saved;
  } catch (err) {
    return { error: err.message };
  }
};

const getAdminCompetition = async (competitionId) => {
  await getNewCompetitionMatchIdsAndDeleteChangedMatches({
    competitionId,
    forceIgnoreDelay: true,
  });
  const data = await getCompetitionData(competitionId);
  data.players = await getCompetitionPlayers(competitionId);
  data.competition = await updateCompetitionSummary({ competitionId });
  return data;
};

module.exports = {
  getCaptureCompetitionWkData,
  getAdminData,
  getUserCapturedMatches,
  getUserTagMatches,
  getCaptureCompetitions,
  getAvailableToCaptureMatchesByCompetition,
  getManageCompetitionsData,
  getNewCompetitionsAndSave,
  saveCompetition,
  getAdminCompetition,
};

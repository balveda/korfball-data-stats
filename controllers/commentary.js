const { nanoid } = require('nanoid');

const CommentaryMatchPlayers = require('../models/commentary/commentaryMatchPlayers');
const CommentaryTeams = require('../models/commentary/commentaryTeams');
const CommentaryMatches = require('../models/commentary/commentaryMatches');
const WkTeams = require('../models/wk/wkTeams');
const WkMatches = require('../models/wk/wkMatches');
const WkMatchPlayers = require('../models/wk/wkMatchPlayers');
const WkPlayers = require('../models/wk/wkPlayers');
const WkCompetitions = require('../models/wk/wkCompetitions');
const KlPlayers = require('../models/kl/klPlayers');
// const TempPlayers = require("../models/wk/tempWkPlayers");

const historicalWKCRanking = [
  { teamId: 34, teamName: 'Netherlands', ranking: 1, year: 1978 },
  { teamId: 35, teamName: 'Belgium', ranking: 2, year: 1978 },
  { teamId: 33, teamName: 'Germany', ranking: 3, year: 1978 },
  { teamId: 113, teamName: 'England', ranking: 4, year: 1978 },
  { teamId: 114, teamName: 'USA', ranking: 5, year: 1978 },
  { teamId: null, teamName: 'Spain', ranking: 6, year: 1978 },
  {
    teamId: null,
    teamName: 'Papua New Guinea',
    ranking: 7,
    year: 1978,
  },
  { teamId: 171, teamName: 'Luxembourg', ranking: 8, year: 1978 },
  { teamId: 34, teamName: 'Netherlands', ranking: 1, year: 1984 },
  { teamId: 35, teamName: 'Belgium', ranking: 2, year: 1984 },
  { teamId: 33, teamName: 'Germany', ranking: 3, year: 1984 },
  { teamId: 113, teamName: 'England', ranking: 4, year: 1984 },
  { teamId: null, teamName: 'Spain', ranking: 5, year: 1984 },
  { teamId: 114, teamName: 'USA', ranking: 6, year: 1984 },
  { teamId: 52, teamName: 'Australia', ranking: 7, year: 1984 },
  { teamId: 169, teamName: 'France', ranking: 8, year: 1984 },
  { teamId: 34, teamName: 'Netherlands', ranking: 1, year: 1987 },
  { teamId: 35, teamName: 'Belgium', ranking: 2, year: 1987 },
  { teamId: 113, teamName: 'England', ranking: 3, year: 1987 },
  { teamId: 58, teamName: 'Chinese Taipei', ranking: 4, year: 1987 },
  { teamId: 33, teamName: 'Germany', ranking: 5, year: 1987 },
  { teamId: 52, teamName: 'Australia', ranking: 6, year: 1987 },
  { teamId: 114, teamName: 'USA', ranking: 7, year: 1987 },
  { teamId: null, teamName: 'Aruba', ranking: 8, year: 1987 },
  { teamId: 48, teamName: 'Portugal', ranking: 9, year: 1987 },
  { teamId: 218, teamName: 'Indonesia', ranking: 10, year: 1987 },
  { teamId: null, teamName: 'Spain', ranking: 11, year: 1987 },
  { teamId: 169, teamName: 'France', ranking: 12, year: 1987 },
  { teamId: 35, teamName: 'Belgium', ranking: 1, year: 1991 },
  { teamId: 34, teamName: 'Netherlands', ranking: 2, year: 1991 },
  { teamId: 58, teamName: 'Chinese Taipei', ranking: 3, year: 1991 },
  { teamId: 33, teamName: 'Germany', ranking: 4, year: 1991 },
  { teamId: 113, teamName: 'England', ranking: 5, year: 1991 },
  { teamId: 48, teamName: 'Portugal', ranking: 6, year: 1991 },
  { teamId: 114, teamName: 'USA', ranking: 7, year: 1991 },
  { teamId: 46, teamName: 'Armenia', ranking: 8, year: 1991 },
  { teamId: 52, teamName: 'Australia', ranking: 9, year: 1991 },
  { teamId: null, teamName: 'Aruba', ranking: 10, year: 1991 },
  { teamId: 55, teamName: 'India', ranking: 11, year: 1991 },
  { teamId: 218, teamName: 'Indonesia', ranking: 12, year: 1991 },
  { teamId: 34, teamName: 'Netherlands', ranking: 1, year: 1995 },
  { teamId: 35, teamName: 'Belgium', ranking: 2, year: 1995 },
  { teamId: 48, teamName: 'Portugal', ranking: 3, year: 1995 },
  { teamId: 52, teamName: 'Australia', ranking: 4, year: 1995 },
  { teamId: 58, teamName: 'Chinese Taipei', ranking: 5, year: 1995 },
  { teamId: 33, teamName: 'Germany', ranking: 6, year: 1995 },
  { teamId: 30, teamName: 'Czech Republic', ranking: 7, year: 1995 },
  { teamId: 113, teamName: 'England', ranking: 8, year: 1995 },
  { teamId: 46, teamName: 'Armenia', ranking: 9, year: 1995 },
  { teamId: 116, teamName: 'Slovakia', ranking: 10, year: 1995 },
  { teamId: 115, teamName: 'South Africa', ranking: 11, year: 1995 },
  { teamId: 55, teamName: 'India', ranking: 12, year: 1995 },
  { teamId: 34, teamName: 'Netherlands', ranking: 1, year: 1999 },
  { teamId: 35, teamName: 'Belgium', ranking: 2, year: 1999 },
  { teamId: 113, teamName: 'England', ranking: 3, year: 1999 },
  { teamId: 33, teamName: 'Germany', ranking: 4, year: 1999 },
  { teamId: 48, teamName: 'Portugal', ranking: 5, year: 1999 },
  { teamId: 58, teamName: 'Chinese Taipei', ranking: 6, year: 1999 },
  { teamId: 52, teamName: 'Australia', ranking: 7, year: 1999 },
  { teamId: 37, teamName: 'Catalonia', ranking: 8, year: 1999 },
  { teamId: 47, teamName: 'Poland', ranking: 9, year: 1999 },
  { teamId: 115, teamName: 'South Africa', ranking: 10, year: 1999 },
  { teamId: 55, teamName: 'India', ranking: 11, year: 1999 },
  { teamId: 217, teamName: 'Japan', ranking: 12, year: 1999 },
  { teamId: 34, teamName: 'Netherlands', ranking: 1, year: 2003 },
  { teamId: 35, teamName: 'Belgium', ranking: 2, year: 2003 },
  { teamId: 30, teamName: 'Czech Republic', ranking: 3, year: 2003 },
  { teamId: 58, teamName: 'Chinese Taipei', ranking: 4, year: 2003 },
  { teamId: 113, teamName: 'England', ranking: 5, year: 2003 },
  { teamId: 48, teamName: 'Portugal', ranking: 6, year: 2003 },
  { teamId: 52, teamName: 'Australia', ranking: 7, year: 2003 },
  { teamId: 33, teamName: 'Germany', ranking: 8, year: 2003 },
  { teamId: 37, teamName: 'Catalonia', ranking: 9, year: 2003 },
  { teamId: 32, teamName: 'Hungary', ranking: 10, year: 2003 },
  { teamId: 115, teamName: 'South Africa', ranking: 11, year: 2003 },
  { teamId: 47, teamName: 'Poland', ranking: 12, year: 2003 },
  { teamId: 116, teamName: 'Slovakia', ranking: 13, year: 2003 },
  { teamId: 55, teamName: 'India', ranking: 14, year: 2003 },
  { teamId: 46, teamName: 'Armenia', ranking: 15, year: 2003 },
  { teamId: 217, teamName: 'Japan', ranking: 16, year: 2003 },
];

const worldChampionshipCompetitionIds = [29, 62, 89, 109, 119, 156];

const getSquadPlayersWithShirtNumbers = async ({ teamId, competitionId }) => {
  const playerIds = await WkMatchPlayers.find({
    competitionId: competitionId,
    teamId: teamId,
  }).distinct('playerId');
  const wkPlayers = await WkPlayers.find({ playerId: { $in: playerIds } });
  for (const player of wkPlayers) {
    const matchPlayer = await WkMatchPlayers.findOne({
      playerId: player.playerId,
      teamId,
    });
    player.shirtInteger = matchPlayer.shirtInteger;
    player.teamId = teamId;
  }

  return wkPlayers;
};

const getMatchTeamsWKCRanking = ({
  match,
  competitions,
  currentCompetitionId,
}) => {
  const teamIds = [match.homeTeamId, match.awayTeamId];
  const worldChampionshipCompetitions = competitions
    .filter((c) => worldChampionshipCompetitionIds.includes(c.competitionId))
    .map((competition) => {
      const date = new Date(competition.startDate);
      const year = parseInt(date.getFullYear());
      competition.competitionRanking = competition.competitionRanking.map(
        (r) => {
          r.year = year;
          return r;
        },
      );
      return competition;
    });
  const databaseRankingObjects = worldChampionshipCompetitions
    .filter((c) => c.competitionId !== currentCompetitionId)
    .reduce((acc, val) => {
      return acc.concat(val.competitionRanking);
    }, [])
    .sort((a, b) => (b.year > a.year ? -1 : 1));
  return [
    ...historicalWKCRanking.filter((r) => teamIds.includes(r.teamId)),
    ...databaseRankingObjects,
  ];
};

const getWkCommentaryDashboard = async ({ matchId }) => {
  const match = await WkMatches.findOne({ matchId });
  if (!match) {
    return {
      matches: [],
      players: [],
      competitions: [],
      teams: [],
    };
  }
  const matchTeamIds = [match.homeTeamId, match.awayTeamId];
  const matches = await WkMatches.find({
    leagueId: 'wk',
    competitionId: { $ne: 999 },
    matchId: { $lt: matchId },
    $or: [
      { wkHomeTeamId: { $in: matchTeamIds } },
      { wkAwayTeamId: { $in: matchTeamIds } },
    ],
  }).sort({ matchId: 1 });

  const competitionIds = matches.reduce(
    (acc, val) =>
      acc.includes(val.competitionId) ? acc : [...acc, val.competitionId],
    [],
  );
  const competitions = await WkCompetitions.find(
    {
      competitionId: { $in: [...competitionIds, match.competitionId] },
    },
    {
      competition_ranking: 0,
      competitionSummary: 0,
      poolRanking: 0,
      matchIds: 0,
    },
  ).sort({ competitionId: -1 });

  let rankingObjects = [];
  if (worldChampionshipCompetitionIds.includes(match.competitionId)) {
    rankingObjects = getMatchTeamsWKCRanking({
      match,
      competitions,
      currentCompetitionId: match.competitionId,
    });
  }
  const allTeamIds = matches.reduce((acc, val) => {
    if (!acc.includes(val.homeTeamId)) {
      acc.push(val.homeTeamId);
    }
    if (!acc.includes(val.awayTeamId)) {
      acc.push(val.awayTeamId);
    }
    return acc;
  }, []);
  const teams = await WkTeams.find(
    { teamId: { $in: allTeamIds } },
    {
      playlistInformation: 0,
      matchesStats: 0,
      teamStats: 0,
      teamCompetitionStats: 0,
      teamOfficials: 0,
    },
  );

  const matchPlayers = await WkMatchPlayers.find({ matchId });
  const tempPlayers = [];
  const matchTeams = teams.filter((t) => matchTeamIds.includes(t.teamId));
  for (const team of matchTeams) {
    const teamMatchPlayers = matchPlayers.filter(
      (p) => p.teamId === team.teamId,
    );
    if (teamMatchPlayers.length === 0) {
      const squadPlayers = await getSquadPlayersWithShirtNumbers({
        teamId: team.teamId,
        competitionId: match.competitionId,
      });
      tempPlayers.push(...squadPlayers);
    }
  }

  const rawPlayers = await WkPlayers.find({
    playerId: { $in: matchPlayers.map((m) => m.playerId) },
  });
  const players = rawPlayers.map((player) => {
    const matchPlayer = matchPlayers.find(
      (p) => p.playerId === player.playerId,
    );
    player.teamId = matchPlayer.teamId;
    return player;
  });

  return {
    matches,
    players: [...players, ...tempPlayers],
    competitions,
    teams,
    match,
    rankingObjects,
  };
};

const saveCommentaryMatch = async (match) => {
  const saved = await CommentaryMatches.findOneAndReplace(
    {
      matchId: match.matchId,
    },
    match,
    { upsert: true },
  );
  return { saved };
};

const saveCommentaryTeam = async (team) => {
  const saved = await CommentaryTeams.findOneAndReplace(
    {
      teamId: team.teamId,
    },
    team,
    { upsert: true },
  );
  return { saved };
};

const saveCommentaryPlayer = async (player) => {
  const saved = await CommentaryMatchPlayers.findOneAndReplace(
    {
      playerId: player.playerId,
    },
    player,
    { upsert: true },
  );
  return { saved };
};

const deleteCommentaryPlayer = async (playerId) => {
  const saved = await CommentaryMatchPlayers.deleteOne({
    playerId,
  });
  return { saved };
};

const deleteCommentaryMatch = async ({ matchId, dbUser }) => {
  const match = await CommentaryMatches.findOne({ matchId });
  if (
    match &&
    (match.createdById === dbUser?.accountId || dbUser?.role === 'admin')
  ) {
    await CommentaryTeams.deleteMany({ matchId: match.matchId });
    await CommentaryMatchPlayers.deleteMany({ matchId: match.matchId });
    await CommentaryMatches.deleteOne({ matchId: match.matchId });
    return match.matchId;
  } else {
    return null;
  }
};

const getCompetitionCommentaryTeams = async (competitionName) => {
  const teamIds = await WkMatches.find({ competitionId: 2024 }).distinct(
    'homeTeamId',
  );
  const teams =
    competitionName === 'KL1'
      ? await WkTeams.find({ teamId: { $in: teamIds } }, { _id: 0, __v: 0 })
      : [];
  return teams;
};

const getCommentaryMatches = async ({ dbUser }) => {
  const matches =
    dbUser?.role === 'admin'
      ? await CommentaryMatches.find().sort({ _id: -1 })
      : await CommentaryMatches.find({ createdById: dbUser?.accountId }).sort({
          _id: -1,
        });
  const teamIds = matches.reduce((acc, val) => {
    if (!acc.includes(val.homeTeamId)) acc.push(val.homeTeamId);
    if (!acc.includes(val.awayTeamId)) acc.push(val.awayTeamId);
    return acc;
  }, []);
  const teams = await CommentaryTeams.find({ teamId: { $in: teamIds } });
  return { teams, matches };
};

const getCommentaryMatchesPublic = async ({ localMatchIds }) => {
  const matches = await CommentaryMatches.find({
    matchId: { $in: localMatchIds },
    createdById: 'anonymous',
  }).sort({ _id: -1 });
  const teamIds = matches.reduce((acc, val) => {
    if (!acc.includes(val.homeTeamId)) acc.push(val.homeTeamId);
    if (!acc.includes(val.awayTeamId)) acc.push(val.awayTeamId);
    return acc;
  }, []);
  const teams = await CommentaryTeams.find({ teamId: { $in: teamIds } });
  return { teams, matches };
};

const createCommentaryMatchFromPasteData = async ({
  teams,
  match,
  players,
  dbUser,
}) => {
  await saveCommentaryMatch({
    ...match,
    createdById: dbUser ? dbUser.accountId : 'anonymous',
    createdByUsername: dbUser ? dbUser.username : 'anonymous',
    createdAt: Date.now(),
  });
  await saveCommentaryTeam(teams[0]);
  await saveCommentaryTeam(teams[1]);
  for (const player of players) {
    await saveCommentaryPlayer(player);
  }
  return match.matchId;
};

const createCommentaryMatchForCompetition = async ({
  teams,
  competitionName,
  dbUser,
}) => {
  if (teams.length !== 2) return null;
  const matchId = nanoid();
  const homePlayers = await CommentaryMatchPlayers.find(
    {
      competitionName,
      teamId: teams[0].teamId,
      basePlayer: true,
    },
    { _id: 0, __v: 0 },
  );

  const awayPlayers = await CommentaryMatchPlayers.find(
    {
      competitionName,
      teamId: teams[1].teamId,
      basePlayer: true,
    },
    { _id: 0, __v: 0 },
  );

  const newHomeTeamId = nanoid();
  const newAwayTeamId = nanoid();

  const match = {
    homeTeamId: newHomeTeamId,
    awayTeamId: newAwayTeamId,
    homeTeam: teams[0].teamName,
    awayTeam: teams[1].teamName,
    competitionName: teams[0].competitionName,
    createdById: dbUser?.accountId,
    createdByUsername: dbUser?.username,
    createdAt: Date.now(),
    matchId,
  };

  await saveCommentaryTeam({
    ...teams[0],
    matchId: matchId,
    baseTeam: false,
    teamId: newHomeTeamId,
  });
  await saveCommentaryTeam({
    ...teams[1],
    matchId: matchId,
    baseTeam: false,
    teamId: newAwayTeamId,
  });

  await saveCommentaryMatch(match);

  for (const player of homePlayers) {
    player.matchId = matchId;
    player.teamId = newHomeTeamId;
    player.playerId = nanoid();
    player.basePlayer = false;
    player.startingPosition = 'homeSub';
    player.divisionLabel = 'homeSub';
    await saveCommentaryPlayer(player);
  }

  for (const player of awayPlayers) {
    player.matchId = matchId;
    player.teamId = newAwayTeamId;
    player.playerId = nanoid();
    player.basePlayer = false;
    player.startingPosition = 'awaySub';
    player.divisionLabel = 'awaySub';
    await saveCommentaryPlayer(player);
  }
  return matchId;
};

const createCommentaryMatchKL2024 = async ({ teams, dbUser }) => {
  if (teams.length !== 2) return null;
  const matchId = nanoid();
  const homePlayers = await KlPlayers.find(
    {
      team2024Id: teams[0].teamId,
    },
    { _id: 0, __v: 0 },
  )
    .lean()
    .exec();

  const awayPlayers = await KlPlayers.find(
    {
      team2024Id: teams[1].teamId,
    },
    { _id: 0, __v: 0 },
  )
    .lean()
    .exec();

  const newHomeTeamId = nanoid();
  const newAwayTeamId = nanoid();

  const match = {
    homeTeamId: newHomeTeamId,
    awayTeamId: newAwayTeamId,
    homeTeam: teams[0].teamName,
    awayTeam: teams[1].teamName,
    competitionName: 'Korfbal League 2023-2024',
    createdById: dbUser?.accountId,
    createdByUsername: dbUser?.username,
    createdAt: Date.now(),
    matchId,
    leagueId: 'kl',
  };

  await saveCommentaryTeam({
    ...teams[0],
    matchId: matchId,
    baseTeam: false,
    teamId: newHomeTeamId,
    leagueId: 'kl',
    manualInputTeam: true,
  });
  await saveCommentaryTeam({
    ...teams[1],
    matchId: matchId,
    baseTeam: false,
    teamId: newAwayTeamId,
    leagueId: 'kl',
    manualInputTeam: true,
  });

  await saveCommentaryMatch(match);

  for (const player of homePlayers) {
    player.matchId = matchId;
    player.teamId = newHomeTeamId;
    player.playerId = nanoid();
    player.basePlayer = false;
    player.startingPosition = 'homeSub';
    player.divisionLabel = 'homeSub';
    player.leagueId = 'kl';
    await saveCommentaryPlayer(player);
  }

  for (const player of awayPlayers) {
    player.matchId = matchId;
    player.teamId = newAwayTeamId;
    player.playerId = nanoid();
    player.basePlayer = false;
    player.startingPosition = 'awaySub';
    player.divisionLabel = 'awaySub';
    player.leagueId = 'kl';
    await saveCommentaryPlayer(player);
  }
  return matchId;
};

const getManualCommentaryMatch = async ({ matchId }) => {
  const match = await CommentaryMatches.findOne({ matchId });
  const teams = await CommentaryTeams.find({
    matchId,
  });
  const players = await CommentaryMatchPlayers.find({ matchId });
  return { teams, match, players };
};

const cloneCommentaryMatch = async ({ matchId, dbUser }) => {
  const { match, teams, players } = await getManualCommentaryMatch({ matchId });
  const oldMatch = JSON.parse(JSON.stringify(match));
  const oldTeams = JSON.parse(JSON.stringify(teams));
  const oldPlayers = JSON.parse(JSON.stringify(players));
  const newMatchId = nanoid();
  const oldHomeTeamId = match.homeTeamId;
  const newHomeTeam = {
    ...oldTeams[0],
    teamId: nanoid(),
    matchId: newMatchId,
  };

  const newAwayTeam = {
    ...oldTeams[1],
    teamId: nanoid(),
    matchId: newMatchId,
  };

  const saveMatch = {
    ...oldMatch,
    createdById: dbUser?.accountId,
    createdByUsername: dbUser?.username,
    createdAt: Date.now(),
    matchId: newMatchId,
    homeTeamId: newHomeTeam.teamId,
    awayTeamId: newAwayTeam.teamId,
  };
  delete saveMatch._id;
  delete newHomeTeam._id;
  delete newAwayTeam._id;

  await saveCommentaryMatch(saveMatch);
  await saveCommentaryTeam(newHomeTeam);
  await saveCommentaryTeam(newAwayTeam);
  for (const player of oldPlayers) {
    const newPlayer = {
      ...player,
      playerId: nanoid(),
      matchId: newMatchId,
      teamId:
        player.teamId === oldHomeTeamId
          ? newHomeTeam.teamId
          : newAwayTeam.teamId,
    };
    delete newPlayer._id;
    await saveCommentaryPlayer(newPlayer);
  }
  return newMatchId;
};

module.exports = {
  deleteCommentaryPlayer,
  saveCommentaryMatch,
  saveCommentaryPlayer,
  saveCommentaryTeam,
  getCompetitionCommentaryTeams,
  getCommentaryMatches,
  getCommentaryMatchesPublic,
  createCommentaryMatchFromPasteData,
  createCommentaryMatchForCompetition,
  cloneCommentaryMatch,
  deleteCommentaryMatch,
  getManualCommentaryMatch,
  getWkCommentaryDashboard,
  createCommentaryMatchKL2024,
};

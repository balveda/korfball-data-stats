const { nanoid } = require("nanoid");
const fetch = require("node-fetch");

const Matches = require("../models/matches");
const Players = require("../models/players");
const Teams = require("../models/teams");
const WkCompetitions = require("../models/wk/wkCompetitions");
const WkMatches = require("../models/wk/wkMatches");
const WkTeams = require("../models/wk/wkTeams");
const WkMatchPlayers = require("../models/wk/wkMatchPlayers");

const { getYoutubeVideoIdFromUrl, getColoursFromTeams } = require("./utils");

const teamColours = [
  { colour: "#E20514", textColour: "white" },
  { colour: "#1C9A6A", textColour: "white" },
];

const getActualStartTime = async (videoURL) => {
  const videoId = getYoutubeVideoIdFromUrl(videoURL);
  const url = `https://youtube.googleapis.com/youtube/v3/videos?part=liveStreamingDetails&id=${videoId}&key=AIzaSyBQZaR-BMns7Tq4tZsBsWeMLIUA_yX9lnU`;
  const response = await fetch(url);
  const data = await response.json();
  if (data) {
    if (response.body.items && response.body.items.length > 0) {
      const liveStreamingDetails = response.body.items[0].liveStreamingDetails;
      return { actualStartTime: liveStreamingDetails.actualStartTime };
    }
  } else {
    return { error: "problem getting video start time" };
  }
};

const createWkDataFromPasteData = async ({ match, players, teams }) => {
  const competition = await WkCompetitions.findOne({
    competitionId: match.competitionId,
  });
  const { leagueId, competitionName } = competition;

  const maxWkMatch = await WkMatches.findOne().sort({ matchId: -1 });
  const wkMatchId = maxWkMatch.matchId + 1;

  // create WkTeam if no id

  let index = 0;

  const wkTeams = [];
  const wkMatchPlayers = [];

  for (const team of teams) {
    if (!team.wkTeamId) {
      const maxWkTeam = await WkMatches.findOne().sort({ teamId: -1 });
      const maxTeamId = maxWkTeam.teamId;
      const wkTeam = {
        teamId: maxTeamId + 1,
        wkTeamId: maxTeamId + 1,
        teamName: team.teamName,
        teamNameShort: team.teamNameShort,
        newImport: true,
        leagueId,
      };
      if (index === 0) {
        match.wkHomeTeamId = wkTeam.teamId;
      } else {
        match.wkAwayTeamId = wkTeam.teamId;
      }

      wkTeams.push(wkTeam);

      await WkTeams.findOneAndReplace(
        {
          teamId: wkTeam.wkTeamId,
        },
        wkTeam,
        { upsert: true }
      );
    } else {
      const existingTeam = await WkTeams.findOne({ teamId: team.wkTeamId });
      wkTeams.push(existingTeam);
    }
  }

  for (const player of players) {
    const wkTeamId = player.wkTeamId
      ? player.wkTeamId
      : wkTeams.reduce((acc, val) => {
          return !acc && player.teamName === val.teamName ? val.wkTeamId : acc;
        }, null);
    const wkTeam = await WkTeams.findOne({ teamId: wkTeamId });
    const wkMatchPlayer = JSON.parse(JSON.stringify(player));
    player.wkTeamId = wkTeam.teamId;
    player.leagueId = leagueId;

    if (!wkMatchPlayer.wkPlayerId) {
      const maxWkPlayer = await WkMatchPlayers.findOne().sort({ playerId: -1 });
      wkMatchPlayer.playerId = maxWkPlayer.playerId + 1;
    } else {
      wkMatchPlayer.playerId = wkMatchPlayer.wkPlayerId;
    }
    wkMatchPlayer.wkTeamId = wkTeamId;
    wkMatchPlayer.teamId = wkTeamId;
    wkMatchPlayer.newImport = true;
    wkMatchPlayer.matchId = wkMatchId;
    wkMatchPlayers.push(wkMatchPlayer);
    await WkMatchPlayers.findOneAndReplace(
      {
        playerId: wkMatchPlayer.playerId,
        matchId: wkMatchId,
      },
      wkMatchPlayer,
      { upsert: true }
    );
  }

  const wkMatch = {
    date: match.date,
    matchId: wkMatchId,
    competitionId: match.competitionId,
    videoURL: match.videoURL,
    homeTeam: match.homeTeam,
    awayTeam: match.awayTeam,
    homeTeamId: match.wkHomeTeamId,
    awayTeamId: match.wkAwayTeamId,
    wkHomeTeamId: match.wkHomeTeamId,
    wkAwayTeamId: match.wkAwayTeamId,
    leagueId,
    newImport: true,
    competitionName,
    matchVideoStartTime: 10,
    startWkTeamId: match.wkHomeTeamId,
    statsUpdatedAfterMatch: false,
    numberOfPlayers: wkMatchPlayers.length,
  };

  await WkMatches.findOneAndReplace(
    {
      matchId: wkMatchId,
    },
    wkMatch,
    { upsert: true }
  );
  return wkMatchId;
};

const getPlayerGoldenGoal = ({ competition }) => {
  return competition.leagueId === "kl" ? true : false;
};

const createMatchFromWK = async ({ matchId, accountId }) => {
  const wkMatch = await WkMatches.findOne({ matchId: matchId });
  const competitionId = parseInt(wkMatch.competitionId, 10);
  const competition = await WkCompetitions.findOne({ competitionId });
  const match = {
    wkCompetitionId: competitionId,
    competitionId: competitionId,
    leagueId: competition.leagueId,
    matchId: nanoid(),
    matchCreated: Date.now(),
    captureFromVideo: true,
    videoURL: wkMatch.videoURL,
    competitionDay: wkMatch.competitionDay,
    matchComplete: false,
    pitchColour: "#5772BB",
    createdById: accountId,
    dataURL: wkMatch.dataURL,
    youtubeThumbnail: wkMatch.youtubeThumbnail,
    public: false,
    date: wkMatch.date,
    matchPeriods: competition.matchPeriods,
    matchDuration: competition.matchDuration,
    playGoldenGoal: getPlayerGoldenGoal({ competition }),
    start: wkMatch.start,
    finished: wkMatch.finished,
  };

  if (match.videoURL) {
    match.actualStartTime = await getActualStartTime(match.videoURL);
  }

  const homeTeamRaw = await WkTeams.findOne(
    {
      teamId: wkMatch.homeTeamId,
    },
    { _id: 0, __v: 0 }
  );

  const awayTeamRaw = await WkTeams.findOne(
    {
      teamId: wkMatch.awayTeamId,
    },
    { _id: 0, __v: 0 }
  );

  const homeTeam = JSON.parse(JSON.stringify(homeTeamRaw));
  const awayTeam = JSON.parse(JSON.stringify(awayTeamRaw));
  homeTeam.hasPlayers = true;
  awayTeam.hasPlayers = true;
  homeTeam.captureShots = true;
  awayTeam.captureShots = true;
  homeTeam.teamNameLong = homeTeam.teamName;
  awayTeam.teamNameLong = awayTeam.teamName;
  homeTeam.competitionId = competitionId;
  awayTeam.competitionId = competitionId;
  // handle importing from both kl and wk
  const homeTeamNameSpilt = homeTeam.teamName.substr(
    0,
    homeTeam.teamName.indexOf("/")
  );

  homeTeam.teamNameShort = homeTeam.countryFlag
    ? homeTeam.countryFlag
    : homeTeamNameSpilt
    ? homeTeamNameSpilt
    : homeTeam.teamName;

  const awayTeamNameSpilt = awayTeam.teamName.substr(
    0,
    awayTeam.teamName.indexOf("/")
  );

  awayTeam.teamNameShort = awayTeam.countryFlag
    ? awayTeam.countryFlag
    : awayTeamNameSpilt
    ? awayTeamNameSpilt
    : awayTeam.teamName;

  homeTeam.teamName = homeTeam.teamNameLong;
  awayTeam.teamName = awayTeam.teamNameLong;
  homeTeam.teamId = nanoid();
  homeTeam.matchId = match.matchId;
  awayTeam.teamId = nanoid();
  awayTeam.matchId = match.matchId;
  match.homeTeam = homeTeam.teamNameLong;
  match.awayTeam = awayTeam.teamNameLong;
  match.homeTeamId = homeTeam.teamId;
  match.awayTeamId = awayTeam.teamId;
  match.wkHomeTeamId = homeTeam.wkTeamId;
  match.wkAwayTeamId = awayTeam.wkTeamId;
  match.matchName = `${homeTeam.teamName} - ${awayTeam.teamName}`;
  const matchDate = match.date.toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  match.matchDescription = `${match.matchName} | ${matchDate} | ${competition.competitionTitle}`;

  const teams = [homeTeam, awayTeam];
  match.matchVideoStartTime = wkMatch.matchVideoStartTime
    ? wkMatch.matchVideoStartTime
    : 10;
  match.wkMatchId = matchId;

  const homeTeamClones = await Teams.find({ wkTeamId: homeTeam.wkTeamId });
  const awayTeamClones = await Teams.find({ wkTeamId: awayTeam.wkTeamId });

  if (homeTeamClones.length) {
    const lastTeam = [...homeTeamClones].pop();
    Object.assign(homeTeam, {
      colour: lastTeam.colour,
      textColour: lastTeam.textColour,
      shotColour: lastTeam.colour,
    });
    homeTeam.previousColours = getColoursFromTeams(homeTeamClones);
  } else {
    Object.assign(homeTeam, teamColours[0]);
  }

  if (awayTeamClones.length) {
    const lastTeam = [...awayTeamClones].pop();
    Object.assign(awayTeam, {
      colour: lastTeam.colour,
      textColour: lastTeam.textColour,
      shotColour: lastTeam.colour,
    });
    awayTeam.previousColours = getColoursFromTeams(awayTeamClones);
  } else {
    Object.assign(awayTeam, teamColours[1]);
  }

  const matchPlayers = await WkMatchPlayers.find(
    { matchId: matchId },
    { _id: 0, __v: 0 }
  );

  const clonePlayers = JSON.parse(JSON.stringify(matchPlayers));
  const players = createPlayersFromWk({
    match,
    matchPlayers: clonePlayers,
    teams,
  });
  await Players.insertMany(players);
  await Matches.create(match);
  await Teams.insertMany(teams);
  return { matchId: match.matchId };
};

const createPlayersFromWk = ({ match, matchPlayers, teams }) => {
  matchPlayers.map((player) => {
    const team = teams.find((t) => t.wkTeamId === player.teamId);

    if (!team) {
      console.warn("no team found", player.teamId);
    }
    player.clonePlayerId = Number.isInteger(player.playerId)
      ? player.playerId
      : 0;
    player.wkTeamId = team.wkTeamId;
    player.playerId = nanoid();
    player.matchId = match.matchId;
    const positionFlag = player.position === "R" ? "Sub" : player.position;
    player.startingPosition = player.position
      ? match.homeTeamId === team.teamId
        ? `home${positionFlag}`
        : `away${positionFlag}`
      : player.divisionLabel;
    player.teamId = team.teamId;
    return player;
  });
  return matchPlayers;
};

const createManualMatch = async ({ match, players, teams, competition }) => {
  Object.assign(match, {
    captureFromVideo: true,
    videoURL: match.videoURL,
    matchComplete: false,
    manualMatch: true,
    matchPeriods: competition.matchPeriods,
    matchDuration: competition.matchDuration,
    playGoldenGoal: competition.playGoldenGoal,
  });

  const homeTeam = { ...teams[0] };
  const awayTeam = { ...teams[1] };
  homeTeam.hasPlayers = true;
  awayTeam.hasPlayers = true;
  homeTeam.captureShots = true;
  awayTeam.captureShots = true;

  match.matchVideoStartTime = 1000;

  const matchId = match.matchId;
  players.forEach((p) => {
    if (p.matchId !== matchId) {
      console.warn("problem with player matchId");
    }
  });
  teams.forEach((t) => {
    if (t.matchId !== matchId) {
      console.warn("problem with player matchId");
    }
  });
  const saveMatch = new Matches(match);
  await saveMatch.save();
  const checkCompetition = await WkCompetitions.findOne({
    competitionId: competition.competitionId,
  });
  if (!checkCompetition) {
    const saveCompetition = new WkCompetitions(competition);
    await saveCompetition.save();
  }

  for (const team of teams) {
    const saveTeam = new Teams(team);
    await saveTeam.save();
  }

  for (const player of players) {
    const savePlayer = new Players(player);
    await savePlayer.save();
  }

  return { players, teams: { homeTeam, awayTeam }, match, competition };
};

const cloneMatch = async ({ matchId, accountId }) => {
  const oldMatch = await Matches.findOne({ matchId });
  const oldTeams = await Teams.find({ matchId });
  const oldPlayers = await Players.find({ matchId });
  const match = JSON.parse(JSON.stringify(oldMatch));
  const teams = JSON.parse(JSON.stringify(oldTeams));
  const players = JSON.parse(JSON.stringify(oldPlayers));

  const clonedMatchId = nanoid();

  for (const team of teams) {
    team.matchId = clonedMatchId;
    team.teamId = nanoid();
    delete team._id;
    delete team.__v;
    const saveTeam = new Teams(team);
    saveTeam.save();
  }

  const oldHomeTeamId = match.homeTeamId;
  const oldStartTeamId = match.startTeamId;
  const newStartTeamId =
    oldStartTeamId === oldHomeTeamId ? teams[0].teamId : teams[1].teamId;

  match.clonedFromMatchId = match.matchId;
  match.matchId = clonedMatchId;
  delete match.captureSummary;
  delete match._id;
  delete match.__v;
  delete match.statsUpdatedAfterMatch;
  delete match.playlistInformation;
  delete match.summary;
  match.homeTeamId = teams[0].teamId;
  match.awayTeamId = teams[1].teamId;
  match.startTeamId = newStartTeamId;
  match.matchComplete = false;
  match.matchCreated = Date.now();
  match.createdById = accountId;
  delete match.homeScore;
  delete match.awayScore;

  const saveMatch = new Matches(match);
  await saveMatch.save();

  for (const player of players) {
    player.matchId = clonedMatchId;
    player.playerId = nanoid();
    delete player._id;
    delete player.__v;
    const newTeamId =
      player.teamId === oldHomeTeamId ? teams[0].teamId : teams[1].teamId;
    player.teamId = newTeamId;
    const savePlayer = new Players(player);
    savePlayer.save();
  }
  return { clonedMatchId };
};

const getCaptureTeamMatchesWkData = async (teamId) => {
  const teamMatches = await WkMatches.find(
    {
      $or: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
      videoURL: { $ne: null },
    },
    { _id: 0, __v: 0, referee: 0 }
  );

  for (const match of teamMatches) {
    match.publicMatches = await Matches.find({
      wkMatchId: match.matchId,
      public: true,
    });
  }
  const wkTeamIds = teamMatches.reduce((acc, val) => {
    if (!acc.includes(val.homeTeamId)) {
      acc.push(val.homeTeamId);
    }
    if (!acc.includes(val.awayTeamId)) {
      acc.push(val.awayTeamId);
    }
    return acc;
  }, []);

  const wkTeams = await WkTeams.find({ teamId: { $in: wkTeamIds } });
  return {
    teamMatches,
    wkTeams,
  };
};

module.exports = {
  createMatchFromWK,
  createManualMatch,
  cloneMatch,
  createWkDataFromPasteData,
  getCaptureTeamMatchesWkData,
};

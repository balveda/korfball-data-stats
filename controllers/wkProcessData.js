const { nanoid } = require('nanoid');

const WkMatches = require('../models/wk/wkMatches');
const WkMatchPlayers = require('../models/wk/wkMatchPlayers');
const WkPlayers = require('../models/wk/wkPlayers');
const WkCompetitions = require('../models/wk/wkCompetitions');
const WkActions = require('../models/wk/wkActions');
const WkLinkedPlayers = require('../models/wk/wkLinkedPlayers');
const WkReferees = require('../models/wk/wkReferees');

const {
  formatPlayerUrl,
  extractIntegerOrZero,
  getYoutubeVideoIdFromUrl,
} = require('./utils');

const getPlayerMatchTimeFast = ({ matchPlayer, actions }) => {
  if (!actions.length) return 0;
  const startTimes = ['A', 'D'].includes(matchPlayer.position) ? [0] : [];
  const endTimes = [];
  const subActions = actions.filter((a) => a.type === 'substitution');
  for (const subAction of subActions) {
    if (subAction.playerInId === matchPlayer.playerId) {
      startTimes.push(subAction.time * 60 + subAction.second);
    } else {
      if (subAction.playerOutId === matchPlayer.playerId) {
        endTimes.push(subAction.time * 60 + subAction.second);
      }
    }
  }
  const lastAction = actions[actions.length - 1];
  if (startTimes.length > endTimes.length) {
    endTimes.push(lastAction.time * 60 + lastAction.second);
  }
  let timeOnPitch = 0;
  startTimes.forEach((startTime, index) => {
    timeOnPitch += endTimes[index] ? endTimes[index] - startTime : 0;
  });

  return timeOnPitch;
};

const getWkPlayerMatchStatsFast = ({ matchPlayer, actions }) => {
  const { playerId } = matchPlayer;
  const started = ['A', 'D'].includes(matchPlayer.position) ? 1 : 0;
  const goals = actions.reduce(
    (acc, val) =>
      acc + (val.type === 'score' && val.playerId === playerId ? 1 : 0),
    0,
  );
  const subbedIn = actions.reduce(
    (acc, val) => acc + (val.playerInId === playerId ? 1 : 0),
    0,
  );
  const subbedOut = actions.reduce(
    (acc, val) => acc + (val.playerOutId === playerId ? 1 : 0),
    0,
  );
  const timeOnPitch = getPlayerMatchTimeFast({
    matchPlayer,
    actions,
  });
  return { goals, subbedIn, subbedOut, timeOnPitch, playerId, started };
};

const processMatchWkDataFast = async ({ match }) => {
  try {
    console.info('processing matchData fast', match.matchId);
    const competition = await WkCompetitions.findOne({
      competitionId: match.competitionId,
    });
    const matchPlayers = await WkMatchPlayers.find({ matchId: match.matchId });
    const players = await WkPlayers.find({
      playerId: { $in: matchPlayers.map((p) => p.playerId) },
    });
    const dbPlayerIds = players.map((p) => p.playerId);
    const playersToCreate = matchPlayers.filter(
      (p) => !dbPlayerIds.includes(p.playerId),
    );

    for (const newPlayer of playersToCreate) {
      const savedNewPlayer = await createWkPlayerFromMatchPlayer(newPlayer);
      players.push(savedNewPlayer);
    }
    const actions = await WkActions.find({ matchId: match.matchId }).sort({
      wkActionIndex: 1,
    });

    for (const player of players) {
      const matchPlayer = matchPlayers.find(
        (p) => p.playerId === player.playerId,
      );
      const matchStats = getWkPlayerMatchStatsFast({
        matchPlayer,
        actions,
      });
      matchStats.matchId = match.matchId;
      matchStats.competitionId = match.competitionId;
      matchStats.seniorInternationalMatch =
        competition.seniorInternationalCompetition;
      matchStats.teamId = matchPlayer.teamId;
      await WkPlayers.findOneAndUpdate(
        { playerId: player.playerId },
        {
          $set: {
            matchesStats: [
              ...player.matchesStats.filter((s) => s.matchId !== match.matchId),
              matchStats,
            ],
          },
        },
      );
    }
    const matchUpdateResult = await WkMatches.findOneAndUpdate(
      { matchId: match.matchId },
      {
        $set: {
          endMatchProcessedWkData: true,
        },
      },
    );
    return matchUpdateResult;
  } catch (error) {
    return { error };
  }
};

const processEndMatchWkDataIfNeeded = async (numberOfMatches = 1) => {
  try {
    const limit = Number.isInteger(numberOfMatches) ? numberOfMatches : 1;
    const matchesNeedingProcessing = await WkMatches.find({
      endMatchProcessedWkData: { $ne: true },
      start: 1,
      finished: 1,
      competitionId: 156,
    }).limit(limit);
    for (const match of matchesNeedingProcessing) {
      await processMatchWkDataFast({ match });
    }
    const processedCheckMatchIds = await WkMatches.find({
      matchId: { $in: matchesNeedingProcessing.map((m) => m.matchId) },
      endMatchProcessedWkData: true,
    }).distinct('matchId');
    return {
      triedToProcess: limit,
      processed: processedCheckMatchIds.length,
      processedMatchIds: processedCheckMatchIds,
    };
  } catch (error) {
    return { error };
  }
};

const createWkPlayerFromMatchPlayer = async (player) => {
  const { playerId, playerName, country } = player;
  if (!playerName) {
    console.error('no player name', player);
  }
  const playerUrl = playerName ? formatPlayerUrl(playerName) : 'unknown-player';
  const newPlayer = {
    playerId,
    playerUrl,
    playerName,
    country,
    playerGender: player.playerGender,
    matchesStats: [],
  };
  await WkPlayers.create(newPlayer);
  return newPlayer;
};
// for linking players / not in use
const getNewLinkedPlayerObjectsFromCompetitionId = async (competitionId) => {
  const matchPlayers = await WkMatchPlayers.find({ competitionId });
  const newLinkedPlayers = [];
  for (const player of matchPlayers) {
    const checkMatchingPlayerNameSameTeam = await WkMatchPlayers.findOne({
      playerName: new RegExp(player.playerName, 'i'),
      teamId: player.teamId,
      playerId: { $ne: player.playerId },
    }).lean();
    if (checkMatchingPlayerNameSameTeam) {
      const linkedIds = [
        player.playerId,
        checkMatchingPlayerNameSameTeam.playerId,
      ].sort((a, b) => a - b);
      const checkAlreadyLinked = await WkLinkedPlayers.findOne({
        changeFromId: linkedIds[0],
      }).lean();
      if (!checkAlreadyLinked) {
        const thisPlayer = await WkMatchPlayers.findOne({
          playerId: linkedIds[1],
        });
        newLinkedPlayers.push({
          changeFromId: linkedIds[0],
          changeToId: linkedIds[1],
          teamId: player.teamId,
          playerName: thisPlayer.playerName,
        });
      }
    }
  }
  return newLinkedPlayers;
};

const processMatchReferees = async ({ match }) => {
  const referees = match.referee.filter(
    (r) =>
      r.role && ['referee', 'assistant referee'].includes(r.role.toLowerCase()),
  );
  for (const referee of referees) {
    const mongoReferee = await WkReferees.findOne({
      refereeId: referee.referee_id,
    });
    if (mongoReferee) {
      if (!mongoReferee.matchIds.includes(match.matchId)) {
        mongoReferee.matchIds = [...mongoReferee.matchIds, match.matchId];
      }
      mongoReferee.name = referee.name;
      mongoReferee.level = referee.level;
      if (
        match.seniorInternationalMatch &&
        !mongoReferee.seniorInternationalMatchIds.includes(match.matchId)
      ) {
        mongoReferee.seniorInternationalMatchIds = [
          ...mongoReferee.seniorInternationalMatchIds,
          match.matchId,
        ];
      }
      await mongoReferee.save();
    } else {
      if (referee.referee_id) {
        await WkReferees.create({
          refereeId: referee.referee_id,
          name: referee.name,
          level: referee.level,
          country: referee.country,
          matchIds: [match.matchId],
          seniorInternationalMatchIds: match.seniorInternationalMatch
            ? [match.matchId]
            : [],
        });
      }
    }
  }
};

const parseMatchPlayersFromApiMatchPlayers = ({ apiMatchPlayers, match }) => {
  const players = apiMatchPlayers.map((player) => {
    player.competitionId = match.competitionId;
    player.matchId = match.matchId;
    player.leagueId = 'wk';
    player.teamId = player.team_id;
    player.playerGender = player.sex === 'M' ? 'male' : 'female';
    player.newImport = true;
    delete player.age;
    if (player.player_id) {
      player.playerId = parseInt(player.player_id);
    }
    if (player.player_name) {
      player.player_name = player.player_name.trim();
    }
    const homeOrAway = player.teamId === match.home_team_id ? 'home' : 'away';
    const startPosition = player.position === 'R' ? 'Sub' : player.position;
    player.shirtNumber = extractIntegerOrZero(player.number).toString();
    player.playerName = player.player_name;
    player.divisionLabel = `${homeOrAway}${startPosition}`;
    player.shirtInteger = parseInt(player.shirtNumber);
    return player;
  });
  return players;
};

const parseMatchFromApiMatch = ({ apiMatch, competitionId }) => {
  const match = apiMatch.info;
  match.matchId = match.ID;
  match.competitionId = competitionId;
  match.videoURL = match.livestream;
  match.homeTeam = match.home_team;
  match.awayTeam = match.away_team;
  match.homeScore = match.home_score;
  match.awayScore = match.away_score;
  match.wkHomeTeamId = match.home_team_id;
  match.wkAwayTeamId = match.away_team_id;
  match.homeTeamId = match.home_team_id;
  match.awayTeamId = match.away_team_id;
  match.gameLength = match.game_length;
  match.leagueId = 'wk';
  match.youtubeThumbnail = match.videoURL
    ? `https://img.youtube.com/vi/${getYoutubeVideoIdFromUrl(
        match.videoURL,
      )}/0.jpg`
    : null;
  match.dataURL = `https://www.worldkorfball.sport/matches/${match.homeTeam
    .toLowerCase()
    .replaceAll('.', '')
    .replaceAll(' ', '-')}-${match.awayTeam
    .toLowerCase()
    .replaceAll('.', '')
    .replaceAll(' ', '-')}-${match.matchId}`;
  match.newImport = true;
  match.referee = match.referee
    ? match.referee.map((ref) => {
        ref.refereeId = ref.referee_id;
        delete ref.age;
        return ref;
      })
    : [];
  return { match, details: apiMatch.details };
};

const parseActionsFromDetails = ({
  details,
  competitionId,
  matchId,
  matchPlayers,
}) => {
  const actions = [];
  Object.entries(details).forEach(([, value]) => {
    actions.push(...value);
  });
  let totalScore = 0;
  let wkActionIndex = 0;
  for (const action of actions) {
    if (action.type === 'score') {
      totalScore++;
    }
    action.wkActionIndex = wkActionIndex;
    action.totalScore = totalScore;
    action.competitionId = competitionId;
    action.matchId = matchId;
    action.minute = action.time;
    action.matchTimeSeconds = action.time * 60 + action.second;
    action.addToMatchTime =
      action.wkActionIndex === 0
        ? action.matchTimeSeconds
        : action.matchTimeSeconds -
          actions[action.wkActionIndex - 1].matchTimeSeconds;
    action.leagueId = 'wk';
    if (action.player_in) {
      action.player_in = action.player_in.trim();
    }

    if (action.player_out) {
      action.player_out = action.player_out.trim();
    }

    if (action.player_name) {
      action.player_name = action.player_name.trim();
    }

    if (action.player_id) {
      action.playerId = action.player_id;
    }
    if (action.team_id) {
      action.teamId = action.team_id;
    }
    if (action.type === 'substitution') {
      action.actionId = nanoid();
      const playerIn = matchPlayers.find(
        (p) => p.player_name === action.player_in,
      );
      if (playerIn) {
        action.playerInId = playerIn.player_id;
        action.substitutionTeamId = playerIn.team_id;
      }
      const playerOut = matchPlayers.find(
        (p) => p.player_name === action.player_out,
      );
      if (playerOut) {
        action.playerOutId = playerOut.player_id;
      }
    }

    action.goal = action.type === 'score' ? 1 : 0;

    action.newImport = true;
    wkActionIndex++;
  }
  return { actions };
};

const parseImportedWkActions = ({
  details,
  competitionId,
  matchId,
  matchPlayers,
}) => {
  const actions = [];
  // eslint-disable-next-line no-unused-vars
  Object.entries(details).forEach(([_, value]) => {
    actions.push(...value);
  });
  let totalScore = 0;
  let index = 0;
  for (const action of actions) {
    if (action.type === 'score') {
      totalScore++;
    }
    action.totalScore = totalScore;
    action.competitionId = competitionId;
    action.matchId = matchId;
    action.leagueId = 'wk';
    if (action.player_in) {
      action.player_in = action.player_in.trim();
    }

    if (action.player_out) {
      action.player_out = action.player_out.trim();
    }

    if (action.player_name) {
      action.player_name = action.player_name.trim();
    }
    if (action.player_id) {
      action.playerId = action.player_id;
    }
    action.matchTimeSeconds = action.time * 60 + action.second;
    action.addToMatchTime =
      index === 0
        ? action.matchTimeSeconds
        : action.matchTimeSeconds - actions[index - 1].matchTimeSeconds;

    if (action.type === 'substitution') {
      const playerIn = matchPlayers.find(
        (p) => p.player_name === action.player_in,
      );
      if (playerIn) {
        action.playerInId = playerIn.player_id;
        action.substitutionTeamId = playerIn.team_id;
      }
      const playerOut = matchPlayers.find(
        (p) => p.player_name === action.player_out,
      );
      if (playerOut) {
        action.playerOutId = playerOut.player_id;
      }
    }
    index++;
  }

  return actions;
};

const getLinkedPlayerIdFromPlayerId = async (changeFromId) => {
  const linkedPlayer = await WkLinkedPlayers.findOne({
    changeFromId: changeFromId,
  });
  return linkedPlayer ? linkedPlayer.changeToId : changeFromId;
};

const getUpdatedPlayersAndActionsAfterLinking = async ({
  matchPlayers,
  actions,
  seniorInternationalMatch,
}) => {
  const linkedPlayers = await WkLinkedPlayers.find({
    changeFromId: { $in: matchPlayers.map((p) => p.playerId) },
  });
  const newPlayers = [
    ...matchPlayers.map((p) => {
      p.seniorInternationalMatch = seniorInternationalMatch;
      return p;
    }),
  ];
  if (linkedPlayers) {
    for (const linkedPlayer of linkedPlayers) {
      const changeFromId = linkedPlayer.changeFromId;
      const changeToId = await getLinkedPlayerIdFromPlayerId(changeFromId);
      actions.map((action) => {
        ['playerId', 'playerInId', 'playerOutId'].forEach((key) => {
          if (action[key] === changeFromId) {
            action[key] = changeToId;
          }
        });
        return action;
      });
      newPlayers.map((player) => {
        if (player.playerId === changeFromId) {
          player.playerId = changeToId;
        }
        return player;
      });
    }
  }
  return {
    updatedMatchPlayers: newPlayers,
    updatedActions: actions.map((p) => {
      p.seniorInternationalMatch = seniorInternationalMatch;
      return p;
    }),
  };
};

const textColours = {
  white: '#ffffff',
  black: '#000000',
  red: '#ff0000',
  grey: '#808080',
  green: '#008000',
  blue: '#0000ff',
  purple: '#800080',
  gold: '#ffd700',
  yellow: '#ffff00',
  orange: '#ffa500',
  pink: '#ffc0cb',
  silver: '#c0c0c0',
  navy: '#000080',
};

// not working atm
const getMatchColoursFromTeams = ({ teams, match }) => {
  const { homeTeamId, awayTeamId } = match;
  const homeTeam = teams.find((t) => t.teamId === homeTeamId);
  const awayTeam = teams.find((t) => t.teamId === awayTeamId);
  const homeShortColour = !match.homeShort
    ? null
    : textColours[
        match.homeShort
          .replaceAll('white', '')
          .replaceAll('black', '')
          .split('/')
          .split(' ')[0]
          .toLowerCase()
          .trim()
      ];
  const homeShirtColour = !match.homeShirt
    ? null
    : textColours[
        match.homeShirt
          .replaceAll('white', '')
          .replaceAll('black', '')
          .split('/')
          .split(' ')[0]
          .toLowerCase()
          .trim()
      ];
  const awayShortColour = !match.awayShort
    ? null
    : textColours[
        match.awayShort
          .replaceAll('white', '')
          .replaceAll('black', '')
          .split('/')
          .split(' ')[0]
          .toLowerCase()
          .trim()
      ];
  const awayShirtColour = !match.awayShirt
    ? null
    : textColours[
        match.awayShirt
          .replaceAll('white', '')
          .replaceAll('black', '')
          .split('/')
          .split(' ')[0]
          .toLowerCase()
          .trim()
      ];
  const homeTeamColour = homeShortColour
    ? homeShortColour
    : homeShirtColour
    ? homeShirtColour
    : homeTeam.previousColours
    ? homeTeam.previousColours[0]
    : 'red';
  let awayTeamColour = awayShortColour
    ? awayShortColour
    : awayShirtColour
    ? awayShirtColour
    : awayTeam.previousColours
    ? [0]
    : 'blue';
  if (awayTeamColour === homeTeamColour && awayTeam.previousColours[1]) {
    awayTeamColour = awayTeam.previousColours
      ? awayTeam.previousColours[1]
      : 'blue';
  }

  const homeTeamTextColour = '#ffffff';
  const awayTeamTextColour = '#ffffff';
  return {
    homeTeamColour,
    homeTeamTextColour,
    awayTeamColour,
    awayTeamTextColour,
  };
};

module.exports = {
  processMatchWkDataFast,
  processEndMatchWkDataIfNeeded,
  getNewLinkedPlayerObjectsFromCompetitionId,
  createWkPlayerFromMatchPlayer,
  processMatchReferees,
  parseMatchPlayersFromApiMatchPlayers,
  parseMatchFromApiMatch,
  parseActionsFromDetails,
  parseImportedWkActions,
  getUpdatedPlayersAndActionsAfterLinking,
  getMatchColoursFromTeams,
};

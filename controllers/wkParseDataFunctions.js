const {
  get2DigitCountryCode,
  getYoutubeVideoIdFromUrl,
  formatPlayerUrl,
  extractIntegerOrZero,
} = require('./utils');

const {
  getTeamFromApi,
  getMatchPlayersFromApi,
  getMatchFromApi,
  getCompetitionFromApi,
} = require('./wkApiFunctions');

const linkPlayersWkData = ({
  linkedPlayers,
  matchPlayers = [],
  wkPlayers = [],
  actions = [],
}) => {
  linkedPlayers.forEach((linkedPlayer) => {
    matchPlayers.map((matchPlayer) => {
      if (matchPlayer.playerId === linkedPlayer.changeFromId) {
        matchPlayer.playerId = linkedPlayer.changeToId;
        matchPlayer.playerUrl = linkedPlayer.playerUrl
          ? linkedPlayer.playerUrl
          : matchPlayer.playerUrl;
      }
      return matchPlayer;
    });
    wkPlayers.map((wkPlayer) => {
      if (wkPlayer.playerId === linkedPlayer.changeFromId) {
        wkPlayer.playerId = linkedPlayer.changeToId;
      }
      return wkPlayer;
    });
    actions.map((action) => {
      if (action.playerId === linkedPlayer.changeFromId) {
        action.playerId = linkedPlayer.changeToId;
      }
      if (action.playerInId === linkedPlayer.changeFromId) {
        action.playerInId = linkedPlayer.changeToId;
      }
      if (action.playerOutId === linkedPlayer.changeFromId) {
        action.playerOutId = linkedPlayer.changeToId;
      }
      return action;
    });
  });
  return { matchPlayers, wkPlayers, actions };
};

const getMatchPlayerTimeOnPitch = ({ matchPlayer, actions }) => {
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

const getMatchPlayerStats = ({ matchPlayer, actions }) => {
  const { playerId, matchId, competitionId, seniorInternationalMatch, teamId } =
    matchPlayer;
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
  const timeOnPitch = getMatchPlayerTimeOnPitch({
    matchPlayer,
    actions,
  });
  return {
    competitionId,
    matchId,
    teamId,
    goals,
    subbedIn,
    subbedOut,
    timeOnPitch,
    playerId,
    started,
    seniorInternationalMatch,
  };
};

const parseTeamFromApi = async ({ teamId, seniorInternationTeam }) => {
  try {
    const apiTeamArray = await getTeamFromApi(teamId);
    const apiTeam = apiTeamArray[0];
    apiTeam.teamId = teamId;
    apiTeam.seniorInternationTeam = seniorInternationTeam;
    apiTeam.teamName = apiTeam.team_name;
    apiTeam.teamNameShort = apiTeam.country_flag;
    apiTeam.countryFlag = apiTeam.country_flag;
    apiTeam.wkTeamId = teamId;
    apiTeam.newImport = true;
    apiTeam.leagueId = 'wk';
    apiTeam.logoIdentifier = get2DigitCountryCode(apiTeam.country_flag);
    apiTeam.logoType = 'worldFlags1';
    apiTeam.colour = apiTeam.short?.toLowerCase()
      ? apiTeam.short?.toLowerCase()
      : 'blue';
    apiTeam.textColour = 'white';
    apiTeam.teamUrl = apiTeam.teamName
      .replaceAll(' ', '-')
      .replaceAll('.', '')
      .replaceAll('(', '')
      .replaceAll(')', '')
      .replaceAll('/', '-')
      .toLowerCase();
    return apiTeam;
  } catch (err) {
    return { error: err };
  }
};

const parseMatchAndActionsAndMatchPlayersFromApi = async ({
  matchId,
  seniorInternationalMatch,
  competitionId,
  linkedPlayers,
}) => {
  const apiMatch = await getMatchFromApi(matchId);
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
  match.gameName = match.game_name;
  match.leagueId = 'wk';
  match.seniorInternationalMatch = seniorInternationalMatch;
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
  const matchPlayers = await parseMatchPlayersFromApi({ match });
  const actions = parseActionsFromDetails({
    details: apiMatch.details,
    matchId,
    competitionId,
    matchPlayers,
  });

  const linkedData = linkPlayersWkData({
    linkedPlayers,
    matchPlayers,
    actions,
  });
  return { match, ...linkedData };
};

const parseMatchPlayersFromApi = async ({ match }) => {
  const { matchId, homeTeamId, seniorInternationalMatch, competitionId } =
    match;
  const apiMatchPlayers = await getMatchPlayersFromApi(matchId);
  return apiMatchPlayers.map((player) => {
    player.competitionId = competitionId;
    player.matchId = matchId;
    player.seniorInternationalMatch = seniorInternationalMatch;
    player.leagueId = 'wk';
    player.teamId = player.team_id;
    player.playerGender = player.sex === 'M' ? 'male' : 'female';
    delete player.age;
    if (player.player_id) {
      player.playerId = parseInt(player.player_id);
    }
    if (player.player_name) {
      player.player_name = player.player_name.trim();
    }
    const homeOrAway = player.teamId === homeTeamId ? 'home' : 'away';
    const startPosition = player.position === 'R' ? 'Sub' : player.position;
    player.shirtNumber = extractIntegerOrZero(player.number).toString();
    player.playerName = player.player_name;
    player.divisionLabel = `${homeOrAway}${startPosition}`;
    player.shirtInteger = parseInt(player.shirtNumber);
    return player;
  });
};

const parseWkPlayerFromMatchPlayer = (player) => {
  const { playerId, playerName } = player;
  const playerUrl = playerName ? formatPlayerUrl(playerName) : 'unknown-player';
  return {
    playerId,
    playerUrl,
    playerName,
    playerGender: player.playerGender,
    matchesStats: [],
  };
};

const parseActionsFromDetails = ({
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
    action.wkActionIndex = index;
    if (action.type === 'score') {
      totalScore++;
    }
    action.totalScore = totalScore;
    action.competitionId = competitionId;
    action.matchId = matchId;
    action.leagueId = 'wk';
    if (action.team_id) {
      action.teamId = action.team_id;
    }
    action.matchTimeSeconds = action.time * 60 + action.second;
    action.addToMatchTime =
      action.wkActionIndex === 0
        ? action.matchTimeSeconds
        : action.matchTimeSeconds -
          actions[action.wkActionIndex - 1].matchTimeSeconds;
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
    if (index === actions.length - 1) {
      action.lastAction = true;
    }
    index++;
  }
  return actions;
};

const parseCompetitionFromApi = async ({ competitionId }) => {
  try {
    const [competition] = await getCompetitionFromApi(competitionId);
    competition.competitionId = competition.ID;
    competition.competitionTitle = competition.title.replace('&#8211;', '-');
    competition.competitionName = competition.competitionTitle;
    competition.competitionDescription = competition.competitionTitle;
    competition.featuredImage = undefined;
    competition.startDate = competition.start_date;
    competition.endDate = competition.end_date;
    competition.location = competition.country;
    competition.competitionRanking = competition.competition_ranking.map(
      (r) => {
        r.teamId = r.team_id;
        return r;
      },
    );
    competition.poolRanking = [].concat.apply([], competition.pool_ranking);
    competition.leagueId = 'wk';
    competition.newImport = true;
    competition.logoType = 'customLogos1';
    competition.logoIdentifier = 'IKFLogo';
    competition.colour = '#004e98';
    competition.textColour = 'white';
    competition.logoDimensions = {
      width: 61,
      height: 60,
    };
    competition.matchDuration = 1920;
    competition.matchPeriods = 4;
    return competition;
  } catch (err) {
    return {
      error: err
        ? err
        : `Failed to get competitionId: ${competitionId} from api`,
    };
  }
};

module.exports = {
  parseCompetitionFromApi,
  parseTeamFromApi,
  parseMatchAndActionsAndMatchPlayersFromApi,
  parseWkPlayerFromMatchPlayer,
  getMatchPlayerStats,
  linkPlayersWkData,
};

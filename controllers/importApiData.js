const WkLinkedPlayers = require('../models/wk/wkLinkedPlayers');
const WkMatches = require('../models/wk/wkMatches');
const WkPlayers = require('../models/wk/wkPlayers');
const WkTeams = require('../models/wk/wkTeams');
const WkActions = require('../models/wk/wkActions');
const WkMatchPlayers = require('../models/wk/wkMatchPlayers');
const WkCompetitions = require('../models/wk/wkCompetitions');
const Matches = require('../models/matches');
const ImportStatus = require('../models/wk/importStatus');

const {
  parseTeamFromApi,
  parseMatchAndActionsAndMatchPlayersFromApi,
  parseWkPlayerFromMatchPlayer,
  getMatchPlayerStats,
  parseCompetitionFromApi,
  linkPlayersWkData,
} = require('./wkParseDataFunctions');

const {
  getCompetitionsFromApi,
  getMatchFromApi,
  getMatchPlayersFromApi,
  getCompetitionFromApi,
  getCompetitionMatchesFromApi,
  getTeamFromApi,
} = require('./wkApiFunctions');

const {
  getYoutubeVideoIdFromUrl,
  extractIntegerOrZero,
  get2DigitCountryCode,
} = require('./utils');

const {
  processMatchWkDataFast,
  createWkPlayerFromMatchPlayer,
  processMatchReferees,
  parseMatchFromApiMatch,
  parseMatchPlayersFromApiMatchPlayers,
  parseActionsFromDetails,
  parseImportedWkActions,
  getUpdatedPlayersAndActionsAfterLinking,
} = require('./wkProcessData');

const getWkCommentaryDataFromApi = async ({ matchId }) => {
  try {
    const matchObject = await getMatchFromApi(matchId);
    if (!matchObject.info?.ID || !matchObject.info?.home_team) {
      throw new Error('match not valid');
    }
    const match = matchObject.info;
    match.matchId = matchId;
    match.competitionName = match.competition_name;
    match.gameName = match.game_name;
    match.videoURL = match.livestream;
    match.homeTeam = match.home_team;
    match.awayTeam = match.away_team;
    match.homeScore = match.home_score;
    match.awayScore = match.away_score;
    match.wkHomeTeamId = match.home_team_id;
    match.wkAwayTeamId = match.away_team_id;
    match.homeTeamId = match.home_team_id;
    match.awayTeamId = match.away_team_id;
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

    const mongoMatch = await WkMatches.findOne({ matchId });
    if (mongoMatch) {
      match.competitionId = mongoMatch.competitionId;
      match.endMatchProcessedWkData = mongoMatch.endMatchProcessedWkData;
      match.numberOfActions = mongoMatch.numberOfActions;
      match.numberOfPlayers = mongoMatch.numberOfPlayers;
      match.seniorInternationalMatch = mongoMatch.seniorInternationalMatch;
      match.matchPeriods = mongoMatch.matchPeriods;
      match.matchDuration = mongoMatch.matchDuration;
      if (match.finished) {
        if (!match.endMatchProcessedWkData) {
          const result = await processMatchWkDataFast({ match });
          match.endMatchProcessedWkData = result.endMatchProcessedWkData;
        }
        await WkMatches.findOneAndReplace(
          {
            matchId,
          },
          match,
          { upsert: true },
        );
      }
    }

    const matchPlayers = await getMatchPlayersFromApi(matchId);
    matchPlayers.map((player) => {
      player.competitionId = match.competitionId;
      player.matchId = matchId;
      player.leagueId = 'wk';
      player.teamId = player.team_id;
      player.playerGender = player.sex === 'M' ? 'male' : 'female';
      player.newImport = true;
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
      player.shirtInteger = parseInt(player.shirtNumber, 10);
      delete player.age;
      return player;
    });
    const actions = parseImportedWkActions({
      details: matchObject.details,
      competitionId: match.competitionId,
      matchId,
      matchPlayers,
    });
    const { updatedMatchPlayers, updatedActions } =
      await getUpdatedPlayersAndActionsAfterLinking({ matchPlayers, actions });
    // DOUBLE CHECK THIS
    const savedMatchPlayers = await WkPlayers.find({
      playerId: { $in: updatedMatchPlayers.map((m) => m.playerId) },
    });

    if (updatedMatchPlayers.length !== savedMatchPlayers.length) {
      for (const player of updatedMatchPlayers) {
        if (!savedMatchPlayers.find((p) => p.playerId === player.playerId)) {
          await createWkPlayerFromMatchPlayer(player);
        }
      }
    }

    const teams = await WkTeams.find(
      {
        teamId: { $in: [match.homeTeamId, match.awayTeamId] },
      },
      {
        playlistInformation: 0,
        matchesStats: 0,
        teamStats: 0,
        teamCompetitionStats: 0,
        teamOfficials: 0,
      },
    );

    teams.map((team) => {
      if (match.homeTeamId === team.teamId) {
        team.colour = match.homeTeamColour ? match.homeTeamColour : team.colour;
        team.textColour = match.homeTeamTextColour
          ? match.homeTextTeamColour
          : team.textColourolour;
      } else {
        team.colour = match.awayTeamColour ? match.awayTeamColour : team.colour;
        team.textColour = match.awayTeamTextColour
          ? match.awayTextTeamColour
          : team.textColourolour;
      }
    });

    const mongoMatchPlayers = await WkMatchPlayers.find({ matchId });
    if (matchPlayers?.length && mongoMatchPlayers.length === 0) {
      await WkMatchPlayers.insertMany(updatedMatchPlayers);
    }

    return {
      actions: updatedActions,
      players: updatedMatchPlayers,
      match,
      teams,
    };
  } catch (error) {
    console.error({ error });
    return { error };
  }
};

const getWkApiMatch = async (props) => {
  try {
    const matchId = props.matchId;
    let competitionId = props.competitionId;
    let seniorInternationalMatch = props.seniorInternationalMatch;
    const mongoMatch = await WkMatches.findOne({ matchId });
    if (!competitionId) {
      if (!mongoMatch) {
        throw new Error('Cannot find match');
      }
      competitionId = mongoMatch.competitionId;
      seniorInternationalMatch = mongoMatch.seniorInternationalMatch;
    }
    const { returnItemsToSave = false } = props;
    const linkedPlayers = await WkLinkedPlayers.find({
      changeToId: { $ne: null },
    });
    const { match, actions, matchPlayers } =
      await parseMatchAndActionsAndMatchPlayersFromApi({
        matchId,
        competitionId,
        seniorInternationalMatch,
        linkedPlayers,
      });
    if (mongoMatch) {
      match.matchPeriods = mongoMatch.matchPeriods;
      match.matchDuration = mongoMatch.matchDuration;
    }
    const mongoWkPlayers = await WkPlayers.find({
      playerId: { $in: matchPlayers.map((p) => p.playerId) },
    });
    const teams = [];
    const teamIds = [match.homeTeamId, match.awayTeamId];
    const mongoTeams = await WkTeams.find({ teamId: { $in: teamIds } });

    const doFullImport =
      !returnItemsToSave &&
      (matchPlayers.length !== mongoWkPlayers.length ||
        mongoTeams.length !== 2);

    if (doFullImport) {
      return await importWkApiMatch({
        matchId,
        competitionId,
        seniorInternationalMatch,
      });
    }

    if (!returnItemsToSave) {
      if (mongoMatch) {
        mongoTeams.map((team) => {
          if (
            team.teamId === mongoMatch.homeTeamId &&
            mongoMatch.homeTeamColour
          ) {
            team.colour = mongoMatch.homeTeamColour;
            team.textColour = mongoMatch.homeTeamTextColour;
          }
          if (
            team.teamId === mongoMatch.awayTeamId &&
            mongoMatch.awayTeamColour
          ) {
            team.colour = mongoMatch.awayTeamColour;
            team.textColour = mongoMatch.awayTeamTextColour;
          }
          return team;
        });
      }

      return { match, actions, matchPlayers, teams: mongoTeams };
    } else {
      for (const teamId of teamIds) {
        const apiTeam = await parseTeamFromApi({
          teamId,
          seniorInternationalTeam: seniorInternationalMatch,
        });
        teams.push(apiTeam);
      }

      const newMatchPlayers = matchPlayers.filter(
        (matchPlayer) =>
          !mongoWkPlayers.find((p) => p.playerId === matchPlayer.playerId),
      );
      const newWkPlayers = [];
      for (const matchPlayer of newMatchPlayers) {
        newWkPlayers.push(parseWkPlayerFromMatchPlayer(matchPlayer));
      }
      const newTeams = [];

      if (mongoTeams.length !== teamIds.length) {
        const teamIdsToCreate = teamIds.filter(
          (teamId) => !mongoTeams.find((t) => t.teamId === teamId),
        );
        for (const teamId of teamIdsToCreate) {
          const newTeam = await parseTeamFromApi({
            teamId,
            seniorInternationalTeam: seniorInternationalMatch,
          });
          newTeams.push(newTeam);
        }
      }

      return {
        match,
        actions,
        matchPlayers,
        teams: [...mongoTeams, ...newTeams],
        wkPlayers: [...mongoWkPlayers, ...newWkPlayers],
        newWkPlayers,
        newTeams,
        mongoTeams,
        linkedPlayers,
      };
    }
  } catch (err) {
    console.error(err);
    return { error: err };
  }
};

const importWkApiMatch = async ({
  matchId,
  competitionId,
  seniorInternationalMatch,
}) => {
  try {
    let seniorInternational = seniorInternationalMatch;

    const competition = await WkCompetitions.findOne({ competitionId });
    if (seniorInternationalMatch === undefined) {
      if (!competition) {
        throw new Error('invalid competition');
      } else {
        seniorInternational = competition.seniorInternationalCompetition;
      }
    }
    const apiData = await getWkApiMatch({
      matchId,
      competitionId,
      seniorInternationalMatch: seniorInternational,
      returnItemsToSave: true,
    });
    const { match, teams, wkPlayers, newTeams, newWkPlayers, mongoTeams } =
      apiData;
    let actions = apiData.actions;
    let matchPlayers = apiData.matchPlayers;
    match.numberOfActions = actions.length;
    match.numberOfPlayers = matchPlayers.length;
    let matchesStatsAdded = false;
    const savedWkPlayers = [];
    const checkIfMatchPlayers = await WkMatchPlayers.find({ matchId });

    if (checkIfMatchPlayers.length === 0) {
      await WkMatchPlayers.insertMany(matchPlayers);
    }
    if (match.finished) {
      matchesStatsAdded = true;
      for (const wkPlayer of wkPlayers) {
        const matchPlayer = matchPlayers.find(
          (p) => p.playerId === wkPlayer.playerId,
        );
        const matchStats = getMatchPlayerStats({ matchPlayer, actions });
        if (newWkPlayers.find((p) => p.playerId === wkPlayer.playerId)) {
          wkPlayer.matchesStats = [matchStats];
          const checkForMongoPlayerId = await WkPlayers.findOne({
            playerId: wkPlayer.playerId,
          });
          const checkForMongoPlayerUrl = await WkPlayers.findOne({
            playerUrl: wkPlayer.playerUrl,
            $and: [
              { playerId: { $ne: null } },
              { playerId: { $ne: wkPlayer.playerId } },
            ],
          });
          if (checkForMongoPlayerUrl) {
            const newLinkedPlayer = {
              changeToId: checkForMongoPlayerUrl.playerId,
              playerName: wkPlayer.playerName,
              playerUrl: wkPlayer.playerUrl,
              changeFromId: wkPlayer.playerId,
            };
            const saveLinkedPlayer = new WkLinkedPlayers(newLinkedPlayer);
            await saveLinkedPlayer.save();
            const linkedData = linkPlayersWkData({
              linkedPlayers: [newLinkedPlayer],
              matchPlayers,
              wkPlayers,
              actions,
            });
            actions = linkedData.actions;
            matchPlayers = linkedData.matchPlayers;
          }

          if (!checkForMongoPlayerId && !checkForMongoPlayerUrl) {
            await WkPlayers.create(wkPlayer);
          } else {
            if (wkPlayer && wkPlayer.save) {
              delete wkPlayer._id;
              await wkPlayer.save();
            }
          }
        } else {
          try {
            await WkPlayers.findOneAndUpdate(
              { _id: wkPlayer._id },
              {
                $set: {
                  matchesStats: [
                    ...wkPlayer.matchesStats.filter(
                      (s) => s.matchId !== match.matchId,
                    ),
                    matchStats,
                  ],
                },
              },
            );
          } catch (err) {
            console.log('problem saving wkPlayer', wkPlayer.playerName, err);
          }
        }

        savedWkPlayers.push(wkPlayer);
      }
    }

    match.endMatchProcessedWkData = matchesStatsAdded;
    match.matchPeriods = competition.matchPeriods;
    match.matchDuration = competition.matchDuration;

    const mongoMatch = await WkMatches.findOne({ matchId });
    if (!mongoMatch) {
      teams.map((team) => {
        if (team.teamId === match.homeTeamId && match.homeTeamColour) {
          team.colour = 'red';
          team.textColour = 'white';
        }
        if (team.teamId === match.awayTeamId && match.awayTeamColour) {
          team.colour = 'blue';
          team.textColour = 'white';
        }
        return team;
      });
    }

    for (const mongoTeam of mongoTeams) {
      await mongoTeam.save();
    }

    await WkTeams.insertMany(newTeams);

    await WkMatches.deleteMany({ matchId });
    await WkMatchPlayers.deleteMany({ matchId });
    await WkActions.deleteMany({ matchId });

    await WkMatches.create(match);
    await WkMatchPlayers.insertMany(matchPlayers);
    await WkActions.insertMany(actions);
    return {
      match,
      actions,
      matchPlayers,
      teams,
      wkPlayers: savedWkPlayers,
      newWkPlayerIds: newWkPlayers.map((p) => p.playerId),
      newTeamIds: newTeams.map((p) => p.teamId),
      matchesStatsAdded,
      newTeams,
    };
  } catch (err) {
    console.error(err);
    return { error: err };
  }
};

const getNewApiCompetitions = async () => {
  try {
    const NUMBER_OF_RECENT_COMPETITIONS_TO_CHECK = 5;
    const DAYS_TO_WAIT_BEFORE_COMPETITION_COMPLETE = 2;
    const uncompletedCompetitions = await WkCompetitions.find({
      leagueId: 'wk',
      competitionComplete: { $ne: true },
    });
    for (const competition of uncompletedCompetitions) {
      const hasMatchesToProcess =
        (await WkMatches.findOne({
          competitionId: competition.competitionId,
          endMatchProcessedWkData: { $ne: true },
        })) !== null;
      if (
        !hasMatchesToProcess &&
        (new Date() - new Date(competition.endDate)) / (1000 * 60 * 60 * 24) >
          DAYS_TO_WAIT_BEFORE_COMPETITION_COMPLETE
      ) {
        competition.competitionComplete = true;
        await competition.save();
      }
    }
    const recentApiCompetitions = await getCompetitionsFromApi({
      numberOfCompetitions: NUMBER_OF_RECENT_COMPETITIONS_TO_CHECK,
    });
    const result = {
      checkedRecentCompetitions: NUMBER_OF_RECENT_COMPETITIONS_TO_CHECK,
      created: 0,
      createdCompetitions: [],
    };
    const mongoCompetitionIds = await WkCompetitions.find({
      leagueId: 'wk',
    }).distinct('competitionId');
    const apiCompetitionsToCreate = recentApiCompetitions.filter(
      (c) => !mongoCompetitionIds.includes(c.ID),
    );
    for (const apiCompetition of apiCompetitionsToCreate) {
      const competition = await parseCompetitionFromApi({
        competitionId: apiCompetition.ID,
      });
      competition.matchPeriods = 4;
      competition.matchDuration = 2400;
      competition.competitionSummary = {
        numberOfMatches: 0,
        numberOfPlayers: 0,
        totalGoals: 0,
      };
      await WkCompetitions.create(competition);
      result.created = result.created + 1;
      result.createdCompetitions.push(competition);
    }

    return result;
  } catch (err) {
    return { error: err.message };
  }
};

const getNewCompetitionMatchIdsAndDeleteChangedMatches = async ({
  competitionId,
  forceDeleteIfNoApiMatches = false,
  forceIgnoreDelay = false,
}) => {
  try {
    const competition = await WkCompetitions.findOne({ competitionId });
    const SECONDS_TO_WAIT_BEFORE_NEXT_IMPORT = 1000 * 60 * 60; // 60 minutes
    const lastImportArray = await ImportStatus.find()
      .sort({ lastImportTime: -1 })
      .limit(1);
    if (!forceIgnoreDelay && lastImportArray.length) {
      if (
        new Date() - new Date(lastImportArray[0].lastImportTime) <
        SECONDS_TO_WAIT_BEFORE_NEXT_IMPORT
      ) {
        console.error(
          'Rejecting: last import was',
          parseInt(
            (new Date() - new Date(lastImportArray[0].lastImportTime)) /
              (1000 * 60),
          ),
          'minutes ago',
        );
        return { competitionMatchIds: [], matchIdsOfDeletedData: [] };
      }
    }
    const apiCompetitionMatches = await getCompetitionMatchesFromApi(
      competitionId,
    );
    const apiCompetitionMatchIds = apiCompetitionMatches.map((m) => m.match_id);
    let matchIdsOfDeletedData = [];
    if (apiCompetitionMatches.length || forceDeleteIfNoApiMatches) {
      const mongoMatchIds = await WkMatches.find({ competitionId }).distinct(
        'matchId',
      );
      matchIdsOfDeletedData = await deleteChangedMatchesData({
        competitionId,
        apiCompetitionMatchIds,
        mongoMatchIds,
      });
      if (matchIdsOfDeletedData.length) {
        const matchIdsToImport = apiCompetitionMatchIds.filter(
          (m) => !mongoMatchIds.includes(m),
        );
        for (const matchId of matchIdsToImport) {
          await importWkApiMatch({
            matchId,
            competitionId,
            seniorInternationalMatch:
              competition.seniorInternationalCompetition,
          });
        }
      }
    }
    await ImportStatus.create({
      lastImportTime: Date.now(),
      importDescription: `getting new competition matchIds from competitionId ${competitionId}, got ${apiCompetitionMatchIds.length}`,
    });
    return {
      competitionMatchIds: apiCompetitionMatchIds,
      matchIdsOfDeletedData,
    };
  } catch (err) {
    return { error: err.message };
  }
};

const deleteChangedMatchesData = async ({
  competitionId,
  apiCompetitionMatchIds,
  mongoMatchIds,
}) => {
  const matchIdsOfDeletedData = mongoMatchIds.filter(
    (id) => !apiCompetitionMatchIds.includes(id),
  );
  await WkMatches.deleteMany({
    competitionId,
    matchId: { $in: matchIdsOfDeletedData },
  });
  await WkActions.deleteMany({
    competitionId,
    matchId: { $in: matchIdsOfDeletedData },
  });
  await WkMatchPlayers.deleteMany({
    competitionId,
    matchId: { $in: matchIdsOfDeletedData },
  });
  return matchIdsOfDeletedData;
};

const updateCompetitionSummary = async ({ competitionId }) => {
  const competitionSummary = await getCompetitionSummary(competitionId);
  const apiCompetitionArray = await getCompetitionFromApi(competitionId);
  const mongoCompetition = await WkCompetitions.findOne({ competitionId });
  if (mongoCompetition) {
    mongoCompetition.competitionSummary = competitionSummary;
    if (apiCompetitionArray?.length) {
      mongoCompetition.competitionRanking =
        apiCompetitionArray[0].competition_ranking;
    }
    const result = await mongoCompetition.save();
    return result;
  } else {
    return { error: 'could not create competitionSummary' };
  }
};

const getCompetitionSummary = async (competitionId) => {
  try {
    const competition = await WkCompetitions.findOne({ competitionId });
    if (!competition || competition.leagueId !== 'wk') {
      return { error: 'competition is not a world korfball competition' };
    }
    if (!competition) throw new Error('Invalid competitionId');
    const malePlayerIds = await WkMatchPlayers.find({
      competitionId,
      playerGender: 'male',
    }).distinct('playerId');
    const femalePlayerIds = await WkMatchPlayers.find({
      competitionId,
      playerGender: 'female',
    }).distinct('playerId');

    const matches = await WkMatches.find({ competitionId });
    const matchIds = matches.map((m) => m.matchId);
    const numberOfMatches = matchIds.length;
    const actions = await WkActions.find({ competitionId });
    const lastActions = await WkActions.aggregate(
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
            _id: '$matchId',
            lastWkAction: { $first: '$$ROOT' },
          },
        },
        {
          $replaceRoot: { newRoot: '$lastWkAction' },
        },
      ],
      (err) => {
        if (err) {
          console.error(err);
        }
      },
    );
    const totalMatchTimeSeconds = lastActions.reduce(
      (acc, val) => acc + val.matchTimeSeconds,
      0,
    );
    const totalGoals = lastActions.reduce(
      (acc, val) => acc + val.totalScore,
      0,
    );
    const maleGoals = await WkActions.count({
      competitionId,
      type: 'score',
      playerId: { $in: malePlayerIds },
    });
    const femaleGoals = await WkActions.count({
      type: 'score',
      competitionId,
      playerId: { $in: femalePlayerIds },
    });
    const numberOfCapturedMatches = await Matches.count({
      matchComplete: true,
      public: true,
      competitionId,
    });

    return {
      competitionId,
      numberOfMatches,
      numberOfPlayers: malePlayerIds.length + femalePlayerIds.length,
      numberOfActions: actions.length,
      totalMatchTimeSeconds,
      averageMatchTime: totalMatchTimeSeconds / numberOfMatches,
      totalGoals,
      maleGoals,
      femaleGoals,
      numberOfCapturedMatches,
    };
  } catch (err) {
    return { error: err.message };
  }
};

const getCompetitionUncompletedMatchIds = async ({ competitionId }) => {
  try {
    const { competitionMatchIds } =
      await getNewCompetitionMatchIdsAndDeleteChangedMatches({ competitionId });
    const uncompletedMatchIds = await WkMatches.find({
      competitionId,
      finished: 1,
      endMatchProcessedWkData: { $ne: true },
    }).distinct('matchId');
    return [...competitionMatchIds, ...uncompletedMatchIds];
  } catch (err) {
    return { error: err.message };
  }
};

const getMatchAndActionsFromApi = async ({ matchId, competitionId }) => {
  try {
    const apiMatch = await getMatchFromApi(matchId);
    const { match, details } = parseMatchFromApiMatch({
      apiMatch,
      competitionId,
    });
    const apiMatchPlayers = await getMatchPlayersFromApi(matchId);

    const matchPlayers = parseMatchPlayersFromApiMatchPlayers({
      apiMatchPlayers,
      competitionId,
      match,
    });

    const { actions } = parseActionsFromDetails({
      details,
      competitionId,
      matchPlayers,
      matchId,
    });
    match.numberOfPlayers = matchPlayers.length;
    match.numberOfActions = actions.length;

    return { match, actions, matchPlayers };
  } catch (err) {
    return {
      error: err
        ? err
        : `Failed to import match from api. matchId ${matchId}, competitionId: ${competitionId}`,
    };
  }
};

const importWkMatchFromApi = async ({ matchId, competitionId }) => {
  try {
    const { match, actions, matchPlayers, error } =
      await getMatchAndActionsFromApi({ matchId, competitionId });
    if (error) return { error };
    const competition = await WkCompetitions.findOne({ competitionId });
    match.seniorInternationalMatch = competition
      ? competition.seniorInternationalCompetition
      : false;
    const { updatedMatchPlayers, updatedActions } =
      await getUpdatedPlayersAndActionsAfterLinking({
        matchPlayers,
        actions,
        seniorInternationalMatch: match.seniorInternationalMatch,
      });
    match.numberOfPlayers = updatedMatchPlayers.length;
    match.numberOfActions = updatedActions.length;
    if (match.referee) {
      await processMatchReferees({ match });
    }
    const wkPlayers = await WkPlayers.find({
      playerId: { $in: updatedMatchPlayers.map((p) => p.playerId) },
    });
    const wkPlayersIds = wkPlayers.map((p) => p.playerId);
    const playersToCreate = updatedMatchPlayers.filter(
      (p) => !wkPlayersIds.includes(p.playerId),
    );
    for (const newPlayer of playersToCreate) {
      await createWkPlayerFromMatchPlayer(newPlayer);
    }
    const mongoMatch = await WkMatches.findOne({ matchId: match.matchId });
    if (mongoMatch) {
      match.endMatchProcessedWkData = mongoMatch.endMatchProcessedWkData;
      match.matchPeriods = mongoMatch.matchPeriods;
      match.matchDuration = mongoMatch.matchDuration;
    }
    if (match && updatedActions && matchPlayers) {
      console.log('deleting and saving', match.matchId);
      await WkMatches.deleteMany({ matchId: matchId });
      await WkMatchPlayers.deleteMany({ matchId: matchId });
      await WkActions.deleteMany({ matchId: matchId });
      await WkMatches.create(match);
      await WkMatchPlayers.insertMany(updatedMatchPlayers);
      await WkActions.insertMany(updatedActions);
      return { wkMatch: match };
    }
  } catch (err) {
    return {
      error: err
        ? err
        : `Failed to import match from api. matchId ${matchId}, competitionId: ${competitionId}`,
    };
  }
};

const importWkCompetition = async (competitionId) => {
  const competition = await parseCompetitionFromApi({ competitionId });
  const apiMatches = await getCompetitionMatchesFromApi(competitionId);
  await handleApiWkMatchHasChanged({
    competitionId,
    apiMatches,
  });
  await importTeamsFromMatches(apiMatches);
  const matches = [];
  console.log(
    competitionId,
    'apiMatches',
    apiMatches.map((m) => m.match_id),
  );
  for (const match of apiMatches) {
    const allStuff = await importWkMatchFromApi({
      matchId: match.match_id,
      competitionId,
    });
    matches.push(allStuff.wkMatch);
  }
  const numberOfCapturedMatches = await Matches.count({
    competitionId: competition.competitionId,
    matchComplete: true,
  });
  const mongoCompetition = await WkCompetitions.findOne({ competitionId });
  const competitionSummary = {
    numberOfWkMatches: matches.length,
    numberOfCapturedMatches,
  };
  if (mongoCompetition) {
    delete mongoCompetition._id;
    await WkCompetitions.findOneAndReplace(
      { competitionId },
      {
        ...competition,
        competitionTitle: mongoCompetition.competitionTitle
          ? mongoCompetition.competitionTitle
          : competition.competitionTitle,
        competitionName: mongoCompetition.competitionName
          ? mongoCompetition.competitionName
          : competition.competitionName,
        competitionDescription: mongoCompetition.competitionDescription
          ? mongoCompetition.competitionDescription
          : competition.competitionDescription,
        competitionSummary,
        featuredImage: mongoCompetition.featuredImage,
        useYouTubeThumbnails: mongoCompetition.useYouTubeThumbnails,
        seniorInternationalCompetition:
          mongoCompetition.seniorInternationalCompetition,
        featuredImageHeight: competition.featuredImageHeight,
        featuredImageWidth: competition.featuredImageWidth,
      },
    );
  } else {
    competition.competitionSummary = competitionSummary;
    await WkCompetitions.create(competition);
  }

  return { competition, matches };
};

const handleApiWkMatchHasChanged = async ({ competitionId, apiMatches }) => {
  await WkMatches.updateMany(
    {
      competitionId,
      matchId: { $nin: apiMatches.map((m) => m.match_id) },
    },
    {
      $set: {
        competitionId: 999,
        leagueId: null,
      },
    },
  );
};

const importTeamsFromMatches = async (wkMatches) => {
  const wkTeamIds = wkMatches.reduce((acc, val) => {
    if (!acc.includes(val.home_team_id)) {
      acc.push(val.home_team_id);
    }
    if (!acc.includes(val.away_team_id)) {
      acc.push(val.away_team_id);
    }
    return acc;
  }, []);

  for (const wkTeamId of wkTeamIds) {
    const mongoTeam = await WkTeams.findOne({
      teamId: wkTeamId,
    });
    if (!mongoTeam) {
      const apiTeamArray = await getTeamFromApi(wkTeamId);
      const apiTeam = apiTeamArray[0];
      apiTeam.teamName = apiTeam.team_name;
      apiTeam.teamNameShort = apiTeam.country_flag;
      apiTeam.countryFlag = apiTeam.country_flag;
      apiTeam.wkTeamId = wkTeamId;
      apiTeam.teamId = wkTeamId;
      apiTeam.newImport = true;
      apiTeam.leagueId = 'wk';
      apiTeam.logoIdentifier = get2DigitCountryCode(apiTeam.country_flag);
      if (['CAT', 'SCO', 'ENG', 'TPE', 'WAL'].includes(apiTeam.country_flag)) {
        apiTeam.logoType = 'customLogos1';
        const lookUpTeam = await WkTeams.findOne({
          logoIdentifier: apiTeam.logoIdentifier,
        });
        if (lookUpTeam) {
          apiTeam.logoDimensions = lookUpTeam.logoDimensions;
        } else {
          apiTeam.logoDimensions = { width: 90, height: 60 };
        }
      } else {
        apiTeam.logoType = 'worldFlags1';
      }
      apiTeam.colour = apiTeam.short?.toLowerCase()
        ? apiTeam.short.toLowerCase()
        : 'blue';
      apiTeam.textColour = 'white';
      apiTeam.teamUrl = apiTeam.teamName
        .replaceAll(' ', '-')
        .replaceAll('.', '')
        .replaceAll('(', '')
        .replaceAll(')', '')
        .replaceAll('/', '-')
        .toLowerCase();

      await WkTeams.findOneAndReplace({ teamId: wkTeamId }, apiTeam, {
        upsert: true,
      });
    }
  }
};

module.exports = {
  getWkApiMatch,
  importWkApiMatch,
  getNewApiCompetitions,
  getNewCompetitionMatchIdsAndDeleteChangedMatches,
  getCompetitionSummary,
  getCompetitionUncompletedMatchIds,
  updateCompetitionSummary,
  getWkCommentaryDataFromApi,
  importWkMatchFromApi,
  importWkCompetition,
};

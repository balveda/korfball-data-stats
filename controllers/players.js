const { nanoid } = require("nanoid");

const WkTeams = require("../models/wk/wkTeams");
const UniquePlayers = require("../models/uniquePlayers");
const Matches = require("../models/matches");
const WkCompetitions = require("../models/wk/wkCompetitions");
const Actions = require("../models/actions");
const Players = require("../models/players");
const Teams = require("../models/teams");
const Leagues = require("../models/leagues");

function shuffle(array) {
  var tmp,
    current,
    top = array.length;
  if (top)
    while (--top) {
      current = Math.floor(Math.random() * (top + 1));
      tmp = array[current];
      array[current] = array[top];
      array[top] = tmp;
    }
  return array;
}

const getRandomPlayers = async () => {
  for (var a = [], i = 0; i < 11; ++i) a[i] = i + 1;

  const shirtNumbers = shuffle(a);
  const females = await UniquePlayers.aggregate([
    { $match: { playerGender: "female" } },
    { $sample: { size: 5 } },
  ]);
  const males = await UniquePlayers.aggregate([
    { $match: { playerGender: "male" } },
    { $sample: { size: 5 } },
  ]);
  const players = [];
  for (let i = 0; i < 5; i++) {
    players.push({
      playerId: nanoid(),
      playerGender: "female",
      shirtNumber: shirtNumbers[i].toString(),
      shirtInteger: shirtNumbers[i],
      playerName: `${females[i].playerName.split(" ")[0]} ${
        males[i].playerName.split(" ")[
          males[i].playerName.split(" ").length - 1
        ]
      }`,
      position: i < 2 ? "A" : i < 4 ? "D" : "Sub",
    });
    players.push({
      playerId: nanoid(),
      playerGender: "male",
      shirtNumber: shirtNumbers[i + 5].toString(),
      shirtInteger: shirtNumbers[i + 5],
      playerName: `${males[i].playerName.split(" ")[0]} ${
        females[i].playerName.split(" ")[
          females[i].playerName.split(" ").length - 1
        ]
      }`,
      position: i < 2 ? "A" : i < 4 ? "D" : "Sub",
    });
  }
  return players;
};

const getDummyLiveCaptureMatchData = async () => {
  const homeBasePlayers = await getRandomPlayers();
  const awayBasePlayers = await getRandomPlayers();
  const dummyTeams = await WkTeams.find(
    { teamId: { $gt: 30 } },
    { matchesStats: 0, playlistInformation: 0, teamCompetitionStats: 0 }
  )
    .sort({ teamId: 1 })
    .limit(2);
  return { homeBasePlayers, awayBasePlayers, dummyTeams };
};

const createPlayersCompetitionStats = ({ players, competitionId }) => {
  for (const player of players) {
    const competitionMatches = player.matchesStats.filter(
      (s) => s.competitionId === competitionId
    );
    player.numberOfMatches = competitionMatches.length;
    player.totalGoals = competitionMatches.reduce((acc, val) => {
      return acc + val.goals;
    }, 0);
    player.totalShots = competitionMatches.reduce((acc, val) => {
      return acc + val.shots;
    }, 0);
    player.shotPercentage = player.totalShots
      ? player.totalGoals / player.totalShots
      : null;
    player.totalRetentions = competitionMatches.reduce((acc, val) => {
      return acc + val.offensiveRetentions + val.defensiveRetentions;
    }, 0);
    player.totalAssists = competitionMatches.reduce((acc, val) => {
      return acc + val.assists;
    }, 0);
    player.wkCloneTeamIds = competitionMatches.reduce(
      (acc, val) => (acc.length === 0 && val.wkTeamId ? [val.wkTeamId] : acc),
      []
    );
  }
  return players;
};

const getUniquePlayers = async () => {
  const players = await UniquePlayers.find(
    { primary: true, numberOfMatches: { $gt: 0 } },
    { _id: 0, __v: 0 }
  ).sort({
    playerName: 1,
  });
  const teams = await WkTeams.find(
    {},
    {
      wkTeamId: 1,
      teamName: 1,
      logoType: 1,
      logoIdentifier: 1,
      logoDimensions: 1,
    }
  );

  return { allPlayers: players, teams };
};

const getUniquePlayerData = async ({ playerUrl, type }) => {
  try {
    if (!playerUrl) return { error: `No player data available` };
    const samePlayers = await UniquePlayers.find(
      {
        playerUrl: playerUrl,
      },
      { _id: 0, __v: 0 }
    );
    if (!samePlayers.length) return { error: `No player data available` };
    const data = { actions: [], matches: [], players: [] };
    const wkTeamIds = [];
    const competitionIds = [];
    data.player = samePlayers.find((p) => p.primary);

    const matchesStats = data.player.matchesStats;

    for (const statObject of matchesStats) {
      const match = await Matches.findOne(
        {
          matchId: statObject.matchId,
        },
        {
          matchId: 1,
          wkHomeTeamId: 1,
          wkAwayTeamId: 1,
          videoURL: 1,
          homeTeamId: 1,
          awayTeamId: 1,
          competitionId: 1,
          playlistInformation: 1,
          summary: 1,
          wkMatchId: 1,
          date: 1,
        }
      );
      const players = await Players.find({ matchId: match.matchId });
      match.playerLookUp = players.map((player) => {
        return { playerId: player.playerId, wkPlayerId: player.clonePlayerId };
      });
      if (!wkTeamIds.includes(match.wkHomeTeamId)) {
        wkTeamIds.push(match.wkHomeTeamId);
      }
      if (!wkTeamIds.includes(match.wkAwayTeamId)) {
        wkTeamIds.push(match.wkAwayTeamId);
      }
      if (!competitionIds.includes(match.competitionId)) {
        competitionIds.push(match.competitionId);
      }
      data.matches.push(match);
      const actions = await Actions.find(
        {
          shootingPlayerId: statObject.playerId,
          matchId: statObject.matchId,
          goal: type ? (type === "goals" ? 1 : 0) : 1,
        },
        {
          actionId: 1,
          actionIndex: 1,
          startAttackIndex: 1,
          attackIndex: 1,
          actionType: 1,
          attackTeamId: 1,
          defenceTeamId: 1,
          shot: 1,
          goal: 1,
          createdAt: 1,
          matchId: 1,
          shotOutcome: 1,
          retentionOutcome: 1,
          lastActionOfAttack: 1,
          matchPeriod: 1,
          matchTimeInPeriod: 1,
          attackDivisionPlayers: 1,
          homeScore: 1,
          awayScore: 1,
          shootingPlayerId: 1,
          assistPlayerId: 1,
          shotPossessionFinal: 1,
          shotType: 1,
          collectPlayerId: 1,
        }
      ).sort({ actionIndex: 1 });
      data.actions.push(...actions);
    }

    const matchIds = matchesStats.map((m) => m.matchId);

    const allTeamPlayers = await Players.find(
      {
        wkTeamId: { $in: wkTeamIds },
        matchId: { $in: matchIds },
      },
      {
        clonePlayerId: 1,
        wkTeamId: 1,
        playerName: 1,
        playerUrl: 1,
        shirtInteger: 1,
      }
    );
    for (const teamPlayer of allTeamPlayers) {
      if (
        !data.players.find((p) => p.clonePlayerId === teamPlayer.clonePlayerId)
      ) {
        teamPlayer.playerId = null;
        data.players.push(teamPlayer);
      }
    }

    data.teams = await WkTeams.find(
      { wkTeamId: { $in: wkTeamIds } },
      {
        wkTeamId: 1,
        teamId: 1,
        teamName: 1,
        logoType: 1,
        logoIdentifier: 1,
        logoDimensions: 1,
      }
    );
    data.competitions = await WkCompetitions.find(
      {
        competitionId: { $in: competitionIds },
      },
      {
        _id: 0,
        __v: 0,
        competitionRanking: 0,
        poolRanking: 0,
        competitionTeamIds: 0,
      }
    ).sort({ startDate: -1 });

    data.matches.sort((a, b) => b.wkMatchId - a.wkMatchId);

    return data;
  } catch (error) {
    return { error };
  }
};

const getCompetitionPlayers = async ({ competitionId, wkTeamId }) => {
  const players = wkTeamId
    ? await UniquePlayers.find({
        wkCloneTeamIds: wkTeamId,
        competitionIds: competitionId,
        primary: true,
      }).sort({
        playerName: 1,
      })
    : await UniquePlayers.find({
        competitionIds: competitionId,
        primary: true,
      }).sort({
        playerName: 1,
      });

  return { players: createPlayersCompetitionStats({ players, competitionId }) };
};

const getAllPlayers = async () => {
  const players = await UniquePlayers.find(
    { numberOfMatches: { $gt: 0 } },
    {},
    { _id: 0, __v: 0 }
  ).sort({
    playerName: 1,
  });
  const teams = await Teams.find(
    {},
    { _id: 0, __v: 0, deleteFlag: 0, inputsConfig: 0, commandsConfig: 0 }
  );
  const competitions = await WkCompetitions.find(
    {},
    {
      _id: 0,
      __v: 0,
      competitionRanking: 0,
      poolRanking: 0,
      competitionTeamIds: 0,
    }
  );
  const leagues = await Leagues.find({}, { matches: 0, leagueStats: 0 });
  return { allPlayers: players, teams, competitions, leagues };
};

const getAllPlayersWithAttacks = async () => {
  const data = await getAllPlayers();
  const { allPlayers, teams, competitions, leagues } = data;
  return {
    allPlayers: allPlayers.filter((p) => p.numberOfAttacks > 0),
    teams,
    competitions,
    leagues,
  };
};

const getTeamPlayers = async (wkTeamId) => {
  const players = await UniquePlayers.find(
    { wkTeamId },
    { _id: 0, __v: 0 }
  ).sort({
    playerName: 1,
  });
  for (const player of players) {
    const lastAppearance = await Players.find({
      clonePlayerId: player.wkPlayerId,
      wkTeamId: player.wkTeamId,
    })
      .sort({ _id: -1 })
      .limit(1);
    if (lastAppearance) {
      player.shirtNumber = lastAppearance[0].shirtNumber;
    }
  }

  return { players };
};

const getPlayerPlaylistData = async ({ playerUrl, type }) => {
  const data = await getUniquePlayerData({ playerUrl, type });
  return data;
};

module.exports = {
  getUniquePlayers,
  getUniquePlayerData,
  getCompetitionPlayers,
  getAllPlayersWithAttacks,
  getTeamPlayers,
  getPlayerPlaylistData,
  getDummyLiveCaptureMatchData,
};

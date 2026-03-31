const WkMatchPlayers = require("../models/wk/wkMatchPlayers");
const WkMatches = require("../models/wk/wkMatches");
const WkActions = require("../models/wk/wkActions");
const WkCompetitions = require("../models/wk/wkCompetitions");
const WkTeams = require("../models/wk/wkTeams");
const WkPlayers = require("../models/wk/wkPlayers");
const WkDivisions = require("../models/wk/wkDivisions");

const addDetailToMatchActions = ({ match, actions, players }) => {
  const currentPlayers = [
    ...players.map((p) => {
      p.divisionLabel = p.position;
      return p;
    }),
  ];

  for (const action of actions) {
    action.teamId = action.team_id;
    const homeScore = actions.reduce((acc, val) => {
      return val.type === "score" && val.teamId === match.homeTeamId
        ? acc + 1
        : acc;
    }, 0);

    const awayScore = actions.reduce((acc, val) => {
      return val.type === "score" && val.teamId === match.awayTeamId
        ? acc + 1
        : acc;
    }, 0);

    const phase = Number.parseInt(
      ((homeScore + awayScore) % 4) - ((homeScore + awayScore) % 4) / 2
    );
    if (action.type === "substitution") {
      const playerOut = currentPlayers.find(
        (player) => player.playerId === action.playerOutId
      );
      const playerOutDivisionLabel = playerOut.divisionLabel;
      const playerIn = currentPlayers.find(
        (player) => player.playerId === action.playerInId
      );
      playerIn.divisionLabel = playerOutDivisionLabel;
      playerOut.divisionLabel = `S`;
    }

    const attackDivisionPlayers = currentPlayers
      .filter(
        (p) =>
          p.teamId === action.teamId &&
          p.divisionLabel === (phase === 0 ? "A" : "D")
      )
      .map((p) => p.playerId)
      .sort((a, b) => a - b);

    const defenceDivisionPlayers = currentPlayers
      .filter(
        (p) =>
          p.teamId === action.teamId &&
          p.divisionLabel === (phase === 1 ? "A" : "D")
      )
      .map((p) => p.playerId)
      .sort((a, b) => a - b);

    action.attackDivisionPlayers = attackDivisionPlayers;
    action.defenceDivisionPlayers = defenceDivisionPlayers;
    action.attackDivisionId = attackDivisionPlayers.join("-");
    action.defenceDivisionId = defenceDivisionPlayers.join("-");
  }
  return actions;
};

const decorateWkActions = async () => {
  let returnActions;
  const competitions = await WkCompetitions.find({ leagueId: "wk" }).limit(1);
  for (const competition of competitions) {
    const matches = await WkMatches.find({
      competitionId: competition.competitionId,
    });
    for (const match of matches) {
      const actions = await WkActions.find({ matchId: match.matchId });
      const players = await WkMatchPlayers.find({ matchId: match.matchId });
      if (!returnActions) {
        returnActions = {
          players,
          actions: addDetailToMatchActions({ match, actions, players }),
        };
      }
    }
  }
  return returnActions;
};

const getWkPlayerData = async ({ playerUrl }) => {
  try {
    const player = await WkPlayers.findOne({ playerUrl });
    if (!player) return { error: "No player found" };
    const data = {};
    data.player = player;
    data.taggedStatisticTeamIds = [];
    const matchIds = await WkMatchPlayers.find({
      playerId: player.playerId,
    }).distinct("matchId");
    data.matches = await WkMatches.find({
      $or: [
        {
          matchId: {
            $in: matchIds,
          },
        },
        { competitionId: 156 },
      ],
    });

    const competitionIds = data.matches.map((m) => m.competitionId);
    data.competitions = await WkCompetitions.find({
      competitionId: { $in: competitionIds },
    }).sort({ competitionId: -1 });
    const teams = await WkTeams.find({
      teamId: {
        $in: [
          ...data.matches.map((m) => m.homeTeamId),
          ...data.matches.map((m) => m.awayTeamId),
        ],
      },
    });
    data.teams = teams;
    return data;
  } catch (error) {
    return error;
  }
};

const getTeamDivisions = async ({ teamId }) => {
  try {
    const divisions = await WkDivisions.find({ teamId });
    const playerIds = divisions
      .reduce((acc, val) => [...acc, ...val.playerIds], [])
      .filter((id) => id);
    const players = await WkPlayers.find(
      { playerId: { $in: playerIds } },
      { playerId: 1, playerName: 1, playerUrl: 1 }
    );
    return { divisions, players };
  } catch (err) {
    return { error: err };
  }
};

const getWkTeamPlayers = async ({ teamId }) => {
  const teamPlayersId = await WkMatchPlayers.find({ teamId }).distinct(
    "playerId"
  );
  const players = await WkPlayers.find({
    playerId: { $in: teamPlayersId },
  });
  return { players };
};

const getAllWkTeams = async () => {
  const wkTeams = await WkTeams.find(
    { leagueId: "wk" },
    {
      playlistInformation: 0,
      teamCompetitionStats: 0,
      matchesStats: 0,
      teamOfficials: 0,
    }
  );
  return { wkTeams };
};

module.exports = {
  decorateWkActions,
  getWkPlayerData,
  getTeamDivisions,
  getWkTeamPlayers,
  getAllWkTeams,
};

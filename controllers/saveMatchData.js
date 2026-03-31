const Matches = require("../models/matches");
const Teams = require("../models/teams");
const Actions = require("../models/actions");
const Players = require("../models/players");
const WkTeams = require("../models/wk/wkTeams");
const WkMatches = require("../models/wk/wkMatches");
const CommentaryMatchPlayers = require("../models/commentary/commentaryMatchPlayers");
const CommentaryTeams = require("../models/commentary/commentaryTeams");
const CommentaryMatches = require("../models/commentary/commentaryMatches");

const saveAction = async (action) => {
  const { matchId, actionId } = action;
  if (action.actionType === "startMatch") {
    const match = await Matches.findOne({ matchId: matchId });
    await Matches.findOneAndUpdate(
      {
        _id: match._id,
      },
      {
        $set: {
          matchVideoStartTime: action.createdAt - 1,
          captureStartRealTime: Date.now(),
        },
      }
    );
    await WkMatches.findOneAndUpdate(
      {
        matchId: match.wkMatchId,
      },
      { $set: { matchVideoStartTime: action.createdAt - 4 } }
    );
  }

  if (action.shotType === "penalty") {
    action.shotLocation = { x: 0, y: 2.5, distanceToKorf: "2.5" };
  }

  const saved = await Actions.replaceOne(
    {
      actionId: actionId,
      matchId: matchId,
    },
    action,
    { upsert: true }
  );

  if (action.goal || action.matchComplete) {
    const match = await Matches.findOne({ matchId: matchId });
    const actions = await Actions.find({ matchId: match.matchId });
    const homeScore = actions.reduce((acc, val) => {
      return val.teamId === match.homeTeamId && val.goal ? acc + 1 : acc;
    }, 0);
    const awayScore = actions.reduce((acc, val) => {
      return val.teamId === match.awayTeamId && val.goal ? acc + 1 : acc;
    }, 0);
    await Matches.findOneAndUpdate(
      { _id: match._id },
      {
        $set: {
          homeScore: homeScore,
          awayScore: awayScore,
        },
      }
    );
  }

  return { savedActionId: actionId, success: saved };
};

const deleteAction = async (actionId) => {
  const actionToDelete = await Actions.findOne({ actionId });
  const saved = await Actions.deleteOne({ actionId: actionId });
  if (actionToDelete.matchComplete) {
    await Matches.findOneAndUpdate(
      { matchId: actionToDelete.matchId },
      {
        $set: {
          matchComplete: false,
        },
      }
    );
  }
  return { deletedActionId: actionId, success: saved };
};

const deleteMatchData = async ({ matchId }) => {
  try {
    await Players.deleteMany({ matchId: matchId });
    await Matches.deleteMany({ matchId: matchId });
    await Teams.deleteMany({ matchId: matchId });
    await Actions.deleteMany({ matchId: matchId });
    return { deleteResult: true };
  } catch (error) {
    return { deleteResult: error };
  }
};

const saveStartTeam = async (saveStartTeamObject) => {
  const saved = await Matches.findOneAndUpdate(
    {
      matchId: saveStartTeamObject.matchId,
    },
    {
      $set: {
        startTeamId: saveStartTeamObject.startTeamId,
      },
    }
  );
  return { saved };
};

const setMatchPlayGoldenGoal = async ({ matchId, playGoldenGoal }) => {
  await Matches.findOneAndUpdate(
    {
      matchId,
    },
    {
      $set: {
        playGoldenGoal,
      },
    }
  );
  return { matchId, playGoldenGoal };
};

const setMatchHasMatchImage = async ({ matchId, hasMatchImage }) => {
  await Matches.findOneAndUpdate(
    {
      matchId,
    },
    {
      $set: {
        hasMatchImage,
      },
    }
  );
  return { matchId, hasMatchImage };
};

const saveTeam = async (team) => {
  const saved = await Teams.replaceOne(
    {
      matchId: team.matchId,
      teamId: team.teamId,
    },
    team
  );

  await WkTeams.findOneAndUpdate(
    { teamId: team.wkTeamId },
    { $set: { previousColours: team.previousColours } }
  );

  return { saved };
};

const saveWkTeam = async (team) => {
  const saved = await WkTeams.replaceOne(
    {
      teamId: team.teamId,
    },
    team
  );

  return { saved };
};

const savePlayer = async (player) => {
  const saved = await Players.replaceOne(
    {
      matchId: player.matchId,
      playerId: player.teamId,
    },
    player,
    { upsert: true, strict: true }
  );

  return { saved };
};

const savePlayers = async (players) => {
  let saveResult;
  for (const player of players) {
    saveResult = await Players.replaceOne(
      {
        matchId: player.matchId,
        playerId: player.playerId,
      },
      player
    );
  }
  return { lastItemSaved: saveResult };
};

const overwritePlayers = async (players) => {
  await Players.deleteMany({ matchId: players[0].matchId });
  let saveResult;
  for (const player of players) {
    const save = new Players(player);
    saveResult = await save.save();
  }

  return { lastItemSaved: saveResult };
};

const saveMatch = async (match) => {
  if (process.env.NODE_ENV === "dev") {
    match.public = true;
  }
  const saved = await Matches.replaceOne(
    {
      matchId: match.matchId,
    },
    match
  );

  if (match.saveVideoBlocked) {
    await WkMatches.findOneAndUpdate(
      { matchId: match.wkMatchId },
      {
        $set: {
          videoBlocked: match.videoBlocked,
        },
      }
    );
  }

  if (!match.matchComplete) {
    const startTeam = await Teams.findOne({ teamId: match.startTeamId });
    if (startTeam) {
      await WkMatches.findOneAndUpdate(
        { matchId: match.wkMatchId },
        {
          $set: {
            matchVideoStartTime: match.matchVideoStartTime,
            startWkTeamId: startTeam.wkTeamId,
          },
        }
      );
    }
  }

  return { saved };
};

const saveMatchInputsConfig = async (matchId, inputsConfig) => {
  const saved = await Matches.findOneAndUpdate(
    {
      matchId: matchId,
    },
    { $set: { inputsConfig: inputsConfig } }
  );
  return saved;
};

const saveCommentaryMatch = async (match) => {
  const saved = await CommentaryMatches.replaceOne(
    {
      matchId: match.matchId,
    },
    match,
    { upsert: true }
  );
  return { saved };
};

const saveCommentaryTeam = async (team) => {
  const saved = await CommentaryTeams.replaceOne(
    {
      teamId: team.teamId,
    },
    team,
    { upsert: true }
  );
  return { saved };
};

const saveCommentaryPlayer = async (player) => {
  const saved = await CommentaryMatchPlayers.replaceOne(
    {
      playerId: player.playerId,
    },
    player,
    { upsert: true }
  );
  return { saved };
};

const deleteCommentaryPlayer = async (playerId) => {
  const saved = await CommentaryMatchPlayers.deleteOne({
    playerId,
  });
  return { saved };
};

module.exports = {
  deleteCommentaryPlayer,
  saveMatch,
  saveStartTeam,
  saveMatchInputsConfig,
  saveTeam,
  savePlayers,
  overwritePlayers,
  saveAction,
  deleteAction,
  deleteMatchData,
  savePlayer,
  saveWkTeam,
  saveCommentaryMatch,
  saveCommentaryPlayer,
  saveCommentaryTeam,
  setMatchPlayGoldenGoal,
  setMatchHasMatchImage,
};

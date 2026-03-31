const Actions = require("../models/actions");
const Teams = require("../models/teams");
const WkCompetitions = require("../models/wk/wkCompetitions");
const Players = require("../models/players");
const Matches = require("../models/matches");
const WkMatches = require("../models/wk/wkMatches");
const WkTeams = require("../models/wk/wkTeams");
const WkActions = require("../models/wk/wkActions");

const {
  getMatchPlaylistInformation,
} = require("./newProcessDataAfterMatchComplete");

const { convertToMinutes } = require("./utils");

const getMatchViewData = async (matchId) => {
  const match = await Matches.findOne(
    { matchId: matchId },
    {
      _id: 0,
      __v: 0,
      deleteFlag: 0,
      keyboardConfig: 0,
      captureSummary: 0,
      colours: 0,
      capturedMatches: 0,
      captureAttacks: 0,
      captureRealTime: 0,
      captureWhistles: 0,
      captureBothTeams: 0,
      captureFromVideo: 0,
      configLevel: 0,
      manualMatch: 0,
    }
  );
  if (!match) {
    return { error: `matchId: ${matchId} not found` };
  }

  const competition = await WkCompetitions.findOne(
    {
      competitionId: match.competitionId
        ? match.competitionId
        : match.wkCompetitionId,
    },
    {
      _id: 0,
      __v: 0,
      competitionRanking: 0,
      poolRanking: 0,
      competitionTeamIds: 0,
    }
  );

  const players = await Players.find(
    {
      matchId: match.matchId,
    },
    {
      _id: 0,
      __v: 0,
      deleteFlag: 0,
      divisionLabel: 0,
      goals: 0,
      totalSeconds: 0,
    }
  );

  const teams = await Teams.find(
    {
      matchId: match.matchId,
    },
    { _id: 0, __v: 0, deleteFlag: 0, commandsConfig: 0 }
  );

  const actions = await Actions.find(
    { matchId: matchId },
    { _id: 0, __v: 0, deleteFlag: 0 }
  ).sort({ actionIndex: 1 });

  if (actions.length && match.playlistInformation.length === 0) {
    match.playlistInformation = getMatchPlaylistInformation({
      actions,
      teams,
      match,
    });
  }

  return {
    match,
    players,
    teams,
    actions,
    competition,
  };
};

const getMatchCaptureData = async (matchId) => {
  const match = await Matches.findOne(
    { matchId: matchId },
    {
      _id: 0,
      __v: 0,
      deleteFlag: 0,
      keyboardConfig: 0,
      captureSummary: 0,
    }
  );
  if (!match) {
    return { error: `matchId: ${matchId} not found` };
  }

  const competition = await WkCompetitions.findOne(
    {
      competitionId: match.competitionId
        ? match.competitionId
        : match.wkCompetitionId,
    },
    { _id: 0, competitionRanking: 0, poolRanking: 0, competitionTeamIds: 0 }
  );

  const players = await Players.find(
    {
      matchId: match.matchId,
    },
    {
      _id: 0,
      __v: 0,
      deleteFlag: 0,
      divisionLabel: 0,
      goals: 0,
      totalSeconds: 0,
    }
  );

  const teams = await Teams.find(
    {
      matchId: match.matchId,
    },
    { _id: 0, __v: 0, deleteFlag: 0 }
  );

  const actions = await Actions.find(
    { matchId: matchId },
    { _id: 0, __v: 0, deleteFlag: 0 }
  ).sort({ actionIndex: 1 });

  match.captureSummary = getCaptureSummary({ actions, match });

  const wkSubActions = await WkActions.find(
    {
      matchId: match.wkMatchId,
      type: "substitution",
    },
    { _id: 0, __v: 0 }
  ).sort({ wkActionIndex: 1 });

  return {
    match,
    players,
    teams,
    competition,
    actions,
    wkSubActions,
  };
};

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
    { upsert: true, strict: true }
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
          finished: match.finished || action.matchComplete ? 1 : 0,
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

  return { deleteActionId: actionId, success: saved };
};

const deleteMatchData = async ({ matchId }) => {
  try {
    await Players.deleteMany({ matchId: matchId });
    await Matches.deleteOne({ matchId: matchId });
    await Teams.deleteMany({ matchId: matchId });
    await Actions.deleteMany({ matchId: matchId });
    return { deletedMatchId: matchId };
  } catch (error) {
    return { error };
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

const saveTeam = async (team) => {
  const saved = await Teams.replaceOne(
    {
      matchId: team.matchId,
      teamId: team.teamId,
    },
    team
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

const getCaptureSummary = ({ actions, match }) => {
  if (!actions.length) {
    return { actions: 0, summaryCreatedAt: Date.now() };
  } else {
    let sortedByActionIndex = true;
    let sortedByCreatedAt = true;
    let attackIndexContiguous = true;
    let currentAttackIndex = 1;

    actions.forEach((action, index) => {
      if (index > 0) {
        if (action.actionIndex !== actions[index - 1].actionIndex + 1) {
          sortedByActionIndex = false;
        }
        if (action.createdAt < actions[index - 1].createdAt) {
          sortedByCreatedAt = false;
        }
        if (action.attackIndex === currentAttackIndex + 1) {
          currentAttackIndex = action.attackIndex;
        } else {
          if (action.attackIndex !== currentAttackIndex) {
            attackIndexContiguous = false;
          }
        }
      }
    });

    const matchPeriods = actions.reduce((acc, val) => {
      return val.endOfPeriod ? acc + 1 : acc;
    }, 0);

    let periodStarted = false;
    let matchVideoTime = 0;

    actions.forEach((action, index) => {
      if (action.startOfPeriod) {
        periodStarted = true;
      } else {
        if (periodStarted) {
          matchVideoTime += action.createdAt - actions[index - 1].createdAt;
        }
        if (action.endOfPeriod) {
          periodStarted = false;
        }
      }
    });
    const totalMatchTime = actions.reduce((acc, val) => {
      return val.addToMatchTime ? acc + val.addToMatchTime : acc;
    }, 0);

    const totalVideoTime = actions.length
      ? actions[actions.length - 1].createdAt - actions[0].createdAt
      : 0;

    const periodTimes = [...Array(matchPeriods)].map((m, index) => {
      return actions.reduce((acc, val) => {
        return val.addToMatchTime && val.matchPeriod === index + 1
          ? acc + val.addToMatchTime
          : acc;
      }, 0);
    });

    return {
      summaryCreatedAt: Date.now(),
      matchId: actions[0].matchId,
      wkMatchId: match.wkMatchId,
      totalMatchTime,
      totalVideoTime,
      matchVideoTime,
      numberOfActions: actions.length,
      matchComplete: match.matchComplete,
      sortedByActionIndex,
      sortedByCreatedAt,
      attackIndexContiguous,
      matchPeriods,
      timePerPeriod: convertToMinutes(totalMatchTime / matchPeriods),
      periodTimes: periodTimes.map((t) => convertToMinutes(t)),
      competitionId: match.competitionId,
    };
  }
};

const getTaggedMatchId = async ({ wkMatchId }) => {
  const match = await Matches.findOne({ wkMatchId });
  return match ? { taggedMatchId: match.matchId } : null;
};

const getLiveMatchData = async ({ matchId }) => {
  const match = await Matches.findOne({ matchId });
  if (!match) return [];
  const actions = await Actions.find(
    { matchId: match.matchId },
    { _id: 0, __v: 0, deleteFlag: 0 }
  ).sort({ actionIndex: 1 });

  return { actions };
};

module.exports = {
  getMatchViewData,
  getMatchCaptureData,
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
  getCaptureSummary,
  getLiveMatchData,
  getTaggedMatchId,
};

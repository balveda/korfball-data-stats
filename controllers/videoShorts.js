const { nanoid } = require("nanoid");

const VideoShorts = require("../models/videoShorts");
const Actions = require("../models/actions");
const Matches = require("../models/matches");
const Competitions = require("../models/competitions");
const WkTeams = require("../models/wk/wkTeams");

const saveVideoAction = async ({ action }) => {
  const videoShort = await VideoShorts.findOne({
    videoShortId: action.videoShortId,
  });

  if (!videoShort) {
    return action;
  }

  const newActions = videoShort.videoActions.map((a) => {
    return a.actionId === action.actionId ? action : a;
  });

  const saveResult = await VideoShorts.findOneAndUpdate(
    { _id: videoShort._id },
    {
      $set: {
        videoActions: newActions,
      },
    }
  );

  return saveResult;
};

const createVideoShort = async ({
  actions,
  players,
  teams,
  settings,
  matches,
  competitions,
}) => {
  const videoShortId = nanoid();
  const videoShort = {
    videoShortId,
    type: settings.type,
    title: settings.title,
    videoActions: actions.map((a, i) => {
      a.videoShortId = videoShortId;
      a.videoShortActionIndex = i;
      return a;
    }),
    playerId: settings.playerId,
    players,
    teams,
    matches,
    settings,
    competitions,
  };

  const newVideoShort = new VideoShorts(videoShort);
  await newVideoShort.save();

  return { videoShortId };
};

const getVideoShort = async ({ videoShortId }) => {
  const videoShort = await VideoShorts.findOne({ videoShortId });
  const matches = await Matches.find({
    matchId: { $in: videoShort.matches.map((m) => m.matchId) },
  });
  const wkTeamIds = matches.reduce((acc, val) => {
    if (!acc.includes(val.wkHomeTeamId)) {
      acc.push(val.wkHomeTeamId);
    }
    if (!acc.includes(val.wkAwayTeamId)) {
      acc.push(val.wkAwayTeamId);
    }
    return acc;
  }, []);
  videoShort.teams = await WkTeams.find({ teamId: { $in: wkTeamIds } });
  videoShort.matches = matches;
  const actionIds = videoShort.videoActions.map((a) => a.actionId);
  const actions = await Actions.find({ actionId: { $in: actionIds } });
  const competitionIds = videoShort.competitions.map((c) => c.competitionId);
  videoShort.competitions = await Competitions.find({
    competitionId: { $in: competitionIds },
  });
  videoShort.videoActions = actions.map((action) => {
    const videoShortAction = videoShort.videoActions.find(
      (a) => a.actionId === action.actionId
    );
    const safeAction = JSON.parse(JSON.stringify(action));
    return { ...safeAction, ...videoShortAction, videoShortId };
  });

  return videoShort;
};

module.exports = {
  createVideoShort,
  getVideoShort,
  saveVideoAction,
};

import { CANCEL_PLAYLIST } from "./../hooks/playlistTypes";
import {
  PREVIOUS_SHOT,
  NEXT_SHOT,
  SEEK_TO_SECONDS,
  PREVIOUS_GOAL,
  NEXT_GOAL,
  PREVIOUS_ATTACK,
  NEXT_ATTACK,
  GO_TO_MATCH_VIDEO_START,
  GO_TO_LAST_ACTION,
  SKIP_TO_NEXT_RESTART,
} from "../hooks/videoStateTypes";

const getPreviousShotTime = ({
  allActions,
  videoState,
  currentNavigationTeamId,
}) => {
  const actionIndexAtVideoTime = allActions.reduce((acc, val) => {
    return val.createdAt <= videoState.playedSeconds ? val.actionIndex : acc;
  }, null);
  return allActions
    .filter(
      (a) =>
        !currentNavigationTeamId || currentNavigationTeamId === a.attackTeamId
    )
    .reduce((acc, val) => {
      return val.actionIndex < actionIndexAtVideoTime && val.shot
        ? val.createdAt
        : acc;
    }, null);
};

const getPreviousGoalTime = ({
  allActions,
  videoState,
  currentNavigationTeamId,
}) => {
  const actionIndexAtVideoTime = allActions.reduce((acc, val) => {
    return val.createdAt <= videoState.playedSeconds ? val.actionIndex : acc;
  }, null);
  return allActions
    .filter(
      (a) =>
        !currentNavigationTeamId || currentNavigationTeamId === a.attackTeamId
    )
    .reduce((acc, val) => {
      return val.actionIndex < actionIndexAtVideoTime && val.goal
        ? val.createdAt
        : acc;
    }, null);
};

const getPreviousAttackTime = ({
  allActions,
  videoState,
  currentNavigationTeamId,
}) => {
  const actionIndexAtVideoTime = allActions.reduce((acc, val) => {
    return val.createdAt <= videoState.playedSeconds ? val.actionIndex : acc;
  }, null);
  const currentAction = allActions.find(
    (a) => a.actionIndex === actionIndexAtVideoTime
  );

  const currentAttackIndex = currentAction.startAttackIndex
    ? currentAction.startAttackIndex
    : currentAction.attackIndex;

  const previousActionIndexByFilterTeam = allActions.reduce((acc, val) => {
    return val.startAttackIndex &&
      val.startAttackIndex < currentAttackIndex &&
      (!currentNavigationTeamId ||
        currentNavigationTeamId === val.possessionTeamId)
      ? val.actionIndex
      : acc;
  }, null);
  const previousPlayingStartAction = previousActionIndexByFilterTeam
    ? allActions.find(
        (a) =>
          a.clockStatus === "clockRunning" &&
          a.actionIndex >= previousActionIndexByFilterTeam
      )
    : null;

  return previousPlayingStartAction
    ? previousPlayingStartAction.createdAt
    : null;
};

const getNextGoalTime = ({
  allActions,
  videoState,
  currentNavigationTeamId,
}) => {
  const actionIndexAtVideoTimePlusOffset = allActions.reduce((acc, val) => {
    return val.createdAt <=
      videoState.playedSeconds + videoState.navigationOffset
      ? val.actionIndex
      : acc;
  }, null);
  const nextGoalAction = allActions
    .filter(
      (a) =>
        !currentNavigationTeamId || currentNavigationTeamId === a.attackTeamId
    )
    .find((a) => a.actionIndex > actionIndexAtVideoTimePlusOffset && a.goal);
  return nextGoalAction ? nextGoalAction.createdAt : null;
};

const getNextShotTime = ({
  allActions,
  videoState,
  currentNavigationTeamId,
}) => {
  const actionIndexAtVideoTimePlusOffset = allActions.reduce((acc, val) => {
    return val.createdAt <=
      videoState.playedSeconds + videoState.navigationOffset
      ? val.actionIndex
      : acc;
  }, null);
  const nextShotAction = allActions
    .filter(
      (a) =>
        !currentNavigationTeamId || currentNavigationTeamId === a.attackTeamId
    )
    .find((a) => a.actionIndex > actionIndexAtVideoTimePlusOffset && a.shot);
  return nextShotAction ? nextShotAction.createdAt : null;
};

const getNextAttackTime = ({
  allActions,
  videoState,
  currentNavigationTeamId,
}) => {
  const actionIndexAtVideoTime = allActions.reduce((acc, val) => {
    return val.createdAt <= videoState.playedSeconds ? val.actionIndex : acc;
  }, null);
  const currentAttackAction = allActions.find(
    (a) => a.actionIndex === actionIndexAtVideoTime
  );
  if (!currentAttackAction) {
    return null;
  }
  const currentAttackIndex = currentAttackAction.startAttackIndex
    ? currentAttackAction.startAttackIndex
    : currentAttackAction.attackIndex;
  const nextAttackStartAction = allActions.find((action) => {
    return (
      action.startAttackIndex > currentAttackIndex &&
      (!currentNavigationTeamId ||
        currentNavigationTeamId === action.possessionTeamId)
    );
  });
  const nextPlayingStartAction = nextAttackStartAction
    ? allActions.find(
        (a) =>
          a.clockStatus === "clockRunning" &&
          a.actionIndex >= nextAttackStartAction.actionIndex
      )
    : null;
  return nextPlayingStartAction ? nextPlayingStartAction.createdAt : null;
};

export const getNextSkipData = ({
  videoState,
  actions,
  currentActionIndex,
}) => {
  const {
    playedSeconds,
    skipWhenClockStopped,
    skipOffsetAfterStop,
    skipOffsetBeforeStart,
    skipLimitTime,
  } = videoState;
  if (!skipWhenClockStopped || !playedSeconds || !currentActionIndex)
    return null;
  const currentAction = actions.find(
    (a) => a.actionIndex === currentActionIndex
  );
  if (!currentAction) return null;
  const nextSkipObjects = actions.reduce((acc, val, index) => {
    if (val.createdAt >= playedSeconds - skipOffsetAfterStop - 1) {
      const nextStartAction = actions.find(
        (a) => a.createdAt > val.createdAt && a.clockStatus === "clockRunning"
      );
      if (index === 0 || val.clockStatus === "clockStopped") {
        if (
          nextStartAction &&
          nextStartAction.createdAt > val.createdAt + skipLimitTime
        ) {
          acc.push({
            actionIndex: val.actionIndex,
            createdAt: val.createdAt,
            gap: nextStartAction.createdAt - val.createdAt,
          });
        }
      }
      return acc;
    } else {
      return acc;
    }
  }, []);

  const nextSkipObject = nextSkipObjects.find(
    (o) => o.createdAt > playedSeconds - skipOffsetAfterStop - 1
  );

  const nextSkipTime = nextSkipObject
    ? nextSkipObject.createdAt + skipOffsetAfterStop
    : null;

  const nextSkipToTime =
    nextSkipTime && nextSkipObject
      ? nextSkipObject.createdAt + nextSkipObject.gap - skipOffsetBeforeStart
      : null;

  return { nextSkipTime, nextSkipToTime };
};

export const getNavigationSeekToTime = ({
  allActions,
  currentNavigationTeamId,
  commandType,
  videoState,
}) => {
  if (!allActions.length) return null;
  const offset = videoState.navigationOffset;
  let seekToTime;
  switch (commandType) {
    case PREVIOUS_SHOT:
      seekToTime = getPreviousShotTime({
        allActions,
        videoState,
        currentNavigationTeamId,
      });
      return seekToTime ? seekToTime - offset : null;
    case NEXT_SHOT:
      seekToTime = getNextShotTime({
        allActions,
        videoState,
        currentNavigationTeamId,
      });
      return seekToTime ? seekToTime - offset : null;
    case PREVIOUS_GOAL:
      seekToTime = getPreviousGoalTime({
        allActions,
        videoState,
        currentNavigationTeamId,
      });

      return seekToTime ? seekToTime - offset : null;
    case NEXT_GOAL:
      seekToTime = getNextGoalTime({
        allActions,
        videoState,
        currentNavigationTeamId,
      });
      return seekToTime ? seekToTime - offset : null;
    case PREVIOUS_ATTACK:
      return getPreviousAttackTime({
        allActions,
        videoState,
        currentNavigationTeamId,
      });
    case NEXT_ATTACK:
      return getNextAttackTime({
        allActions,
        videoState,
        currentNavigationTeamId,
      });
    case GO_TO_MATCH_VIDEO_START: {
      const startAction = allActions.find((a) => a.actionType === "startMatch");
      return startAction ? startAction.createdAt : null;
    }
    case GO_TO_LAST_ACTION:
      return allActions.length
        ? allActions[allActions.length - 1].createdAt
        : null;
    case SKIP_TO_NEXT_RESTART: {
      const actionIndexAtVideoTime = allActions.reduce((acc, val) => {
        return val.createdAt <= videoState.playedSeconds
          ? val.actionIndex
          : acc;
      }, null);
      const nextActiveAction = allActions.find(
        (a, index) =>
          a.actionIndex > actionIndexAtVideoTime &&
          a.clockStatus === "clockRunning" &&
          allActions[index - 1].clockStatus === "clockStopped"
      );
      return nextActiveAction ? nextActiveAction.createdAt : null;
    }
    default:
      return null;
  }
};

export const processVideoSkipMode = ({
  playlistState,
  currentActionIndex,
  videoState,
  allActions,
  dispatchVideoState,
  timeNow,
  lastSeekNotificationObject,
}) => {
  const { playedSeconds, videoStartTime, skipWhenClockStopped } = videoState;
  if (
    !playlistState.playlistPlaying &&
    playedSeconds &&
    skipWhenClockStopped &&
    videoStartTime &&
    playedSeconds > videoStartTime + 5 &&
    currentActionIndex
  ) {
    const nextSkipData = getNextSkipData({
      videoState,
      actions: allActions,
      currentActionIndex,
    });
    if (
      nextSkipData &&
      nextSkipData.nextSkipToTime &&
      nextSkipData?.nextSkipTime - playedSeconds < 1 &&
      videoState.seekToTime !== nextSkipData.nextSkipToTime &&
      !videoState.seekNotifications.find(
        (n) => n.seekToTime === nextSkipData.nextSkipToTime
      )
    ) {
      const seekNotification = {
        seekFromTime: nextSkipData.nextSkipTime,
        seekToTime: nextSkipData.nextSkipToTime,
        seekRealTime: timeNow,
        seekType: "skipMode",
        seekLabel: "auto skip",
      };
      if (
        !lastSeekNotificationObject ||
        seekNotification.seekToTime !== lastSeekNotificationObject.seekToTime
      ) {
        const seekToTime = seekNotification.seekToTime;
        videoState.videoRef.seekTo(seekToTime);
        dispatchVideoState({
          type: SEEK_TO_SECONDS,
          payload: { seekToTime, seekNotification },
        });

        return seekNotification;
      }
    }
  }
};

export const processPlaylistProgress = ({
  playlistState,
  videoState,
  lastSeekNotificationObject,
  dispatchPlaylistState,
  dispatchVideoState,
  timeNow,
}) => {
  const { playedSeconds } = videoState;

  const currentPlaylistMarker = playlistState.playlistMarkers.find(
    (m) => playedSeconds >= m.seekTo && playedSeconds < m.seekAt
  );
  const nextPlaylistMarker = currentPlaylistMarker
    ? playlistState.playlistMarkers.find(
        (m) =>
          m.seekTo > playedSeconds &&
          m.actionIndex !== currentPlaylistMarker.actionIndex
      )
    : playlistState.playlistMarkers.find((m) => m.seekTo > playedSeconds);
  const secondsSinceLastSeek = lastSeekNotificationObject
    ? (timeNow - lastSeekNotificationObject.seekRealTime) / 1000
    : 999999999;
  if (
    !currentPlaylistMarker &&
    nextPlaylistMarker &&
    nextPlaylistMarker.seekTo !== videoState.videoStartTime &&
    secondsSinceLastSeek > 3
  ) {
    const seekNotification = {
      seekFromTime: videoState.playedSeconds,
      seekToTime: nextPlaylistMarker.seekTo,
      seekRealTime: Date.now(),
      seekType: "playlist",
      seekLabel: "next on playlist",
    };
    if (
      !lastSeekNotificationObject ||
      seekNotification.seekToTime !== lastSeekNotificationObject.seekToTime
    ) {
      const seekToTime = nextPlaylistMarker.seekTo;
      videoState.videoRef.seekTo(seekToTime);
      dispatchVideoState({
        type: SEEK_TO_SECONDS,
        payload: { seekToTime, seekNotification },
      });

      return seekNotification;
    }
  }
  if (!nextPlaylistMarker) {
    const finalPlaylistMarker = playlistState.playlistMarkers.reduce(
      (acc, val) => {
        return val;
      },
      null
    );
    if (finalPlaylistMarker && finalPlaylistMarker.seekAt < playedSeconds) {
      dispatchPlaylistState({
        type: CANCEL_PLAYLIST,
      });
    }
  }
};

export const processSeekTo = ({
  seekToTime,
  seekNotification,
  videoState,
  lastSeekNotificationObject,
  dispatchVideoState,
  timeNow,
}) => {
  if (!videoState.videoRef) return;
  const lastSeekTime = lastSeekNotificationObject
    ? lastSeekNotificationObject.seekToTime
    : null;
  const timeSinceLastSeek = lastSeekTime ? timeNow - lastSeekTime / 1000 : null;

  if (
    !timeSinceLastSeek ||
    timeSinceLastSeek > 3 ||
    seekNotification.seekToTime !== lastSeekTime
  ) {
    videoState.videoRef.seekTo(seekToTime);
    dispatchVideoState({
      type: SEEK_TO_SECONDS,
      payload: { seekToTime, seekNotification },
    });

    return seekNotification;
  } else {
    return null;
  }
};

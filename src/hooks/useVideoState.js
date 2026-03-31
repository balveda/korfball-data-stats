import React from "react";
import { defaultVideoState } from "../data/defaultVideoState";
import { getNavigationObjects } from "../utils/getNavigationObjects";

import {
  PLAY_VIDEO,
  PAUSE_VIDEO,
  TOGGLE_PLAY_PAUSE,
  MUTE_VIDEO,
  UNMUTE_VIDEO,
  ON_VIDEO_READY,
  SET_VIDEO_DURATION,
  SET_VIDEO_PROGRESS,
  SET_VIDEO_URL,
  SET_VIDEO_REF,
  // SET_VIDEO_VOLUME,
  // SET_BUFFER_TIME,
  // SET_ALLOWED_VIDEO_SPEEDS,
  // SET_VIDEO_SPEED,
  SET_MATCH_VIDEO_START_TIME,
  GO_TO_MATCH_VIDEO_START,
  SLOW_DOWN,
  SPEED_UP,
  SEEK_TO_SECONDS,
  SLOW_DOWN_FOR_INPUT,
  RESUME_SPEED_AFTER_INPUT,
  INCREASE_NAVIGATION_OFFSET,
  DECREASE_NAVIGATION_OFFSET,
  SET_NAVIGATION_OFFSET,
  RESET_LAST_KEY_COMMAND,
  INCREASE_SKIP_STEP,
  DECREASE_SKIP_STEP,
  SET_NAVIGATION_TYPE,
  SET_SHOW_VIDEO,
  SET_SKIP_WHEN_STOPPED,
  SET_SKIP_BEFORE_START,
  SET_SKIP_AFTER_STOP,
  SET_SKIP_LIMIT_TIME,
  SET_CANCEL_SKIP_OBJECT,
  SET_INPUT_VIDEO_SPEED,
} from "./videoStateTypes";

export default function useVideoState(pageMode) {
  const [state, dispatch] = React.useReducer(reducer, defaultVideoState);
  function reducer(state, action) {
    const navigationObjects = getNavigationObjects(pageMode);
    let index;
    switch (action.type) {
      case SET_INPUT_VIDEO_SPEED:
        return { ...state, inputVideoSpeed: action.payload.inputVideoSpeed };
      case SET_CANCEL_SKIP_OBJECT:
        return { ...state, cancelSkipObject: action.payload.cancelSkipObject };
      case SET_SKIP_LIMIT_TIME:
        return { ...state, skipLimitTime: action.payload.skipLimitTime };
      case SET_SKIP_WHEN_STOPPED:
        return {
          ...state,
          skipWhenClockStopped: action.payload.skipWhenClockStopped,
        };
      case SET_SKIP_AFTER_STOP:
        return {
          ...state,
          skipOffsetAfterStop: action.payload.skipOffsetAfterStop,
        };
      case SET_SKIP_BEFORE_START:
        return {
          ...state,
          skipOffsetBeforeStart: action.payload.skipOffsetBeforeStart,
        };
      case SET_SHOW_VIDEO:
        return { ...state, showVideo: action.payload.showVideo };
      case SET_NAVIGATION_TYPE:
        return {
          ...state,
          currentNavigationType: action.payload.currentNavigationType,
        };
      case DECREASE_SKIP_STEP:
        index = navigationObjects
          .map((n) => n.type)
          .indexOf(state.currentNavigationType);
        return {
          ...state,
          lastKeyCommand: action.lastKeyCommand,
          currentNavigationType:
            index > 0
              ? navigationObjects[index - 1].type
              : navigationObjects[navigationObjects.length - 1].type,
        };
      case INCREASE_SKIP_STEP:
        index = navigationObjects
          .map((n) => n.type)
          .indexOf(state.currentNavigationType);
        return {
          ...state,
          lastKeyCommand: action.lastKeyCommand,
          currentNavigationType:
            index < navigationObjects.length - 1
              ? navigationObjects[index + 1].type
              : navigationObjects[0].type,
        };
      case SET_MATCH_VIDEO_START_TIME:
        return action.payload.videoStartTime
          ? { ...state, videoStartTime: action.payload.videoStartTime }
          : state;
      case GO_TO_MATCH_VIDEO_START:
        return { ...state, seekToTime: state.videoStartTime };
      case PLAY_VIDEO:
        return {
          ...state,
          playing: true,
          lastKeyCommand: action.lastKeyCommand,
        };
      case PAUSE_VIDEO:
        return {
          ...state,
          playing: false,
          lastKeyCommand: action.lastKeyCommand,
        };
      case TOGGLE_PLAY_PAUSE:
        return {
          ...state,
          playing: !state.playing,
          lastKeyCommand: action.lastKeyCommand,
        };
      case RESET_LAST_KEY_COMMAND:
        return { ...state, lastKeyCommand: null };
      case MUTE_VIDEO:
        return { ...state, playVideoSounds: false };
      case UNMUTE_VIDEO:
        return { ...state, playVideoSounds: true };
      case ON_VIDEO_READY:
        return {
          ...state,
          playing: false,
          videoReady: true,
        };
      case SET_VIDEO_DURATION:
        return {
          ...state,
          duration: action.payload.duration,
        };
      case SET_VIDEO_PROGRESS:
        return { ...state, ...action.payload.progressProps };
      case SET_VIDEO_URL:
        return {
          ...state,
          videoURL: action.payload.videoURL,
          localVideo: action.payload.localVideo,
        };
      case SET_VIDEO_REF:
        return {
          ...state,
          videoRef: action.payload.videoRef,
        };
      case SEEK_TO_SECONDS:
        return {
          ...state,
          lastKeyCommand: action.lastKeyCommand,
          seekToTime: action.payload.seekToTime,
          lastSeekToTime: action.payload.seekToTime
            ? action.payload.seekToTime
            : state.lastSeekToTime,
          seekNotifications: action.payload.seekNotification
            ? [
                action.payload.seekNotification,
                ...state.seekNotifications.slice(0, 3),
              ]
            : state.seekNotifications,
        };
      case SLOW_DOWN:
        index = state.allowedVideoSpeeds.indexOf(state.videoSpeed);
        return {
          ...state,
          videoSpeed:
            index > 0 ? state.allowedVideoSpeeds[index - 1] : state.videoSpeed,
        };
      case SPEED_UP:
        index = state.allowedVideoSpeeds.indexOf(state.videoSpeed);
        return {
          ...state,
          videoSpeed:
            index < state.allowedVideoSpeeds.length - 1
              ? state.allowedVideoSpeeds[index + 1]
              : state.videoSpeed,
        };
      case SLOW_DOWN_FOR_INPUT:
        return {
          ...state,
          videoSpeed: state.inputVideoSpeed,
          revertToVideoSpeed: state.videoSpeed,
        };
      case RESUME_SPEED_AFTER_INPUT:
        return {
          ...state,
          videoSpeed: state.revertToVideoSpeed ? state.revertToVideoSpeed : 1,
        };
      case SET_NAVIGATION_OFFSET:
        return { ...state, navigationOffset: action.payload.navigationOffset };
      case INCREASE_NAVIGATION_OFFSET:
        return { ...state, navigationOffset: state.navigationOffset + 1 };

      case DECREASE_NAVIGATION_OFFSET:
        return {
          ...state,
          navigationOffset:
            state.navigationOffset > 0
              ? state.navigationOffset - 1
              : state.navigationOffset,
        };
      default:
        console.warn("UNKNOWN VIDEO STATE REDUCER", action.type);
        return state;
    }
  }

  return [state, dispatch];
}

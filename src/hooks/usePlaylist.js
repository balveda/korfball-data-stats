import { useReducer } from "react";

import {
  START_CUSTOM_PLAYLIST,
  INCREASE_BEFORE_PLAYLIST,
  DECREASE_BEFORE_PLAYLIST,
  INCREASE_AFTER_PLAYLIST,
  DECREASE_AFTER_PLAYLIST,
  CANCEL_PLAYLIST,
  SET_BEFORE_PLAYLIST,
  SET_AFTER_PLAYLIST,
} from "./playlistTypes";

import { createPlaylistMarkersFromObject } from "../utils/playlistFunctions";

function playlistReducer(playlistState, action) {
  let playlistMarkers;
  let offsetBefore;
  switch (action.type) {
    case DECREASE_BEFORE_PLAYLIST:
      return {
        ...playlistState,
        offsetBefore:
          playlistState.offsetBefore > 1
            ? playlistState.offsetBefore - 1
            : playlistState.offsetBefore,
      };
    case SET_BEFORE_PLAYLIST:
      return {
        ...playlistState,
        offsetBefore: action.payload.value,
      };
    case SET_AFTER_PLAYLIST:
      return {
        ...playlistState,
        offsetAfter: action.payload.value,
      };
    case INCREASE_BEFORE_PLAYLIST:
      return {
        ...playlistState,
        offsetBefore:
          playlistState.offsetBefore < 10
            ? playlistState.offsetBefore + 1
            : playlistState.offsetBefore,
      };
    case DECREASE_AFTER_PLAYLIST:
      return {
        ...playlistState,
        offsetAfter:
          playlistState.offsetAfter > 1
            ? playlistState.offsetAfter - 1
            : playlistState.offsetAfter,
      };
    case INCREASE_AFTER_PLAYLIST:
      return {
        ...playlistState,
        offsetAfter:
          playlistState.offsetAfter < 10
            ? playlistState.offsetAfter + 1
            : playlistState.offsetAfter,
      };
    case START_CUSTOM_PLAYLIST:
      offsetBefore =
        action.payload.playlistObject.playlistType === "attacks"
          ? 0
          : playlistState.offsetBefore;
      playlistMarkers = createPlaylistMarkersFromObject({
        playlistObject: action.payload.playlistObject,
        allActions: action.payload.allActions,
        offsetBefore,
        offsetAfter: playlistState.offsetAfter,
      });
      return {
        ...playlistState,
        playlistPlaying: !!playlistMarkers.length,
        playlistType: action.payload.playlistObject.playlistType,
        playlistTitle: action.payload.playlistObject.title,
        seekToTime: playlistMarkers[0]
          ? playlistMarkers[0].videoTime - offsetBefore
          : null,
        playlistMarkers,
        playlistObject: action.payload.playlistObject,
        lastSeekToTimeSet: Date.now(),
      };
    case CANCEL_PLAYLIST:
      return {
        playlistMarkers: [],
        playlistObject: playlistState.playlistObject,
        playlistPlaying: false,
        offsetBefore: playlistState.offsetBefore,
        offsetAfter: playlistState.offsetAfter,
        delayBeforeSeekAgain: playlistState.delayBeforeSeekAgain,
      };
    default:
      throw new Error("UNRECOGNISED TYPE IN PLAYLIST REDUCER", action.type);
  }
}

const usePlaylist = () => {
  const [playlistState, dispatchPlaylistState] = useReducer(playlistReducer, {
    playlistMarkers: [],
    offsetBefore: 3,
    offsetAfter: 3,
    playlistObject: null,
    playlistPlaying: false,
    delayBeforeSeekAgain: 3000,
  });
  return {
    playlistState,
    dispatchPlaylistState,
  };
};

export default usePlaylist;

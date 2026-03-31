import { useReducer } from "react";
import {
  UPDATE_TEAMS_FILTER,
  UPDATE_DIVISIONS_FILTER,
  UPDATE_INCLUDE_SHOT_TYPES,
  UPDATE_INCLUDE_SHOT_OUTCOMES,
  UPDATE_INCLUDE_POSSESSION_OUTCOMES,
  INCREASE_BEFORE_PLAYLIST,
  DECREASE_BEFORE_PLAYLIST,
  INCREASE_AFTER_PLAYLIST,
  DECREASE_AFTER_PLAYLIST,
  SET_BEFORE_PLAYLIST,
  SET_AFTER_PLAYLIST,
  SET_ATTACKS_FILTER,
  SET_INITIAL_PLAYLIST_OBJECT,
  SET_MAX_SHOTS,
  SET_NUMBER_OF_SHOTS_RANGE,
  UPDATE_ATTACKS_WITH_GOALS,
  UPDATE_PLAYERS_STAT_TYPES,
  SET_PLAYER_PLAYLIST_PLAYER_IDS,
  UPDATE_INCLUDE_WHISTLE_TYPES,
  UPDATE_SHOW_CARDS,
} from "./playlistObjectTypes";

import {
  shotsPlaylistObject,
  attacksPlaylistObject,
  playersPlaylistObject,
  metaPlaylists,
  decisionsPlaylistObject,
} from "../data/playlists";

const groupToggle = ({ value, currentValues, allValues }) => {
  const newDivisionsFilter =
    currentValues.length === 1 && currentValues.includes(value)
      ? allValues
      : [
          ...allValues.filter((v) => {
            if (v === value) {
              return !currentValues.includes(v);
            } else {
              return currentValues.includes(v);
            }
          }),
        ];
  return newDivisionsFilter;
};

const playlistObjectsReducer = (playlistObjects, action) => {
  const { playlistTab, currentMetaPlaylistType } = action.payload;
  const newArray = playlistObjects.concat(
    ...metaPlaylists.map((metaPlaylist) => {
      return metaPlaylist.playlistObject;
    })
  );
  return [
    ...newArray.map((playlistObject) => {
      const isCurrent =
        playlistObject.playlistTab === playlistTab
          ? playlistTab === "highlights"
            ? playlistObject.metaPlaylistType === currentMetaPlaylistType
            : playlistObject.playlistTab === playlistTab
          : false;
      return isCurrent
        ? playlistObjectReducer(playlistObject, action)
        : playlistObject;
    }),
  ];
};

const playlistObjectReducer = (playlistObject, action) => {
  switch (action.type) {
    case UPDATE_INCLUDE_WHISTLE_TYPES:
      return {
        ...playlistObject,
        includeWhistleTypes: groupToggle({
          value: action.payload.value,
          currentValues: playlistObject.includeWhistleTypes,
          allValues: playlistObject.allIncludeWhistleTypes,
        }),
      };
    case UPDATE_SHOW_CARDS:
      return { ...playlistObject, showCards: action.payload.value };
    case SET_PLAYER_PLAYLIST_PLAYER_IDS:
      return { ...playlistObject, selectedPlayerIds: action.payload.value };
    case UPDATE_PLAYERS_STAT_TYPES:
      return {
        ...playlistObject,
        includeStatTypes: groupToggle({
          value: action.payload.value,
          currentValues: playlistObject.includeStatTypes,
          allValues: playlistObject.allIncludeStatTypes,
        }),
      };
    case UPDATE_ATTACKS_WITH_GOALS:
      return { ...playlistObject, attacksWithGoals: action.payload.value };
    case SET_MAX_SHOTS:
      return { ...playlistObject, maxShots: action.payload.value };
    case SET_NUMBER_OF_SHOTS_RANGE:
      return {
        ...playlistObject,
        minShotsInRange: action.payload.value[0],
        maxShotsInRange: action.payload.value[1],
      };
    case SET_ATTACKS_FILTER:
      return { ...playlistObject, attacksFilter: action.payload.value };
    case SET_INITIAL_PLAYLIST_OBJECT:
      return {
        ...action.payload.playlistObject,
      };
    case UPDATE_TEAMS_FILTER: {
      const newTeamsFilter = groupToggle({
        value: action.payload.value,
        currentValues: playlistObject.teamsFilter,
        allValues: playlistObject.allTeamsFilter,
      });
      return {
        ...playlistObject,
        teamsFilter: newTeamsFilter,
        divisionsFilter: playlistObject.allDivisionsFilter.filter(
          (divisionLabel) => {
            return newTeamsFilter.includes(divisionLabel.substring(0, 4));
          }
        ),
      };
    }
    case UPDATE_DIVISIONS_FILTER: {
      const newDivisionsFilter = groupToggle({
        value: action.payload.value,
        currentValues: playlistObject.divisionsFilter,
        allValues: playlistObject.allDivisionsFilter,
      });
      return {
        ...playlistObject,
        divisionsFilter: newDivisionsFilter,
        teamsFilter: playlistObject.allTeamsFilter.filter((teamRole) => {
          return newDivisionsFilter.find(
            (divisionLabel) => divisionLabel.substring(0, 4) === teamRole
          );
        }),
      };
    }
    case UPDATE_INCLUDE_SHOT_TYPES:
      return {
        ...playlistObject,
        includeShotTypes: groupToggle({
          value: action.payload.value,
          currentValues: playlistObject.includeShotTypes,
          allValues: playlistObject.allIncludeShotTypes,
        }),
      };
    case UPDATE_INCLUDE_SHOT_OUTCOMES:
      return {
        ...playlistObject,
        includeShotOutcomes: groupToggle({
          value: action.payload.value,
          currentValues: playlistObject.includeShotOutcomes,
          allValues: playlistObject.allIncludeShotOutcomes,
        }),
      };
    case UPDATE_INCLUDE_POSSESSION_OUTCOMES:
      return {
        ...playlistObject,
        includePossessionOutcomes: groupToggle({
          value: action.payload.value,
          currentValues: playlistObject.includePossessionOutcomes,
          allValues: playlistObject.allIncludePossessionOutcomes,
        }),
      };
    case DECREASE_BEFORE_PLAYLIST:
      return {
        ...playlistObject,
        offsetBefore:
          playlistObject.offsetBefore > 1
            ? playlistObject.offsetBefore - 1
            : playlistObject.offsetBefore,
      };
    case SET_BEFORE_PLAYLIST:
      return {
        ...playlistObject,
        offsetBefore: action.payload.value,
      };
    case SET_AFTER_PLAYLIST:
      return {
        ...playlistObject,
        offsetAfter: action.payload.value,
      };
    case INCREASE_BEFORE_PLAYLIST:
      return {
        ...playlistObject,
        offsetBefore:
          playlistObject.offsetBefore < 10
            ? playlistObject.offsetBefore + 1
            : playlistObject.offsetBefore,
      };
    case DECREASE_AFTER_PLAYLIST:
      return {
        ...playlistObject,
        offsetAfter:
          playlistObject.offsetAfter > 1
            ? playlistObject.offsetAfter - 1
            : playlistObject.offsetAfter,
      };
    case INCREASE_AFTER_PLAYLIST:
      return {
        ...playlistObject,
        offsetAfter:
          playlistObject.offsetAfter < 10
            ? playlistObject.offsetAfter + 1
            : playlistObject.offsetAfter,
      };
    default:
      throw new Error(
        "UNRECOGNISED TYPE IN PLAYLIST OBJECT REDUCER",
        action.type
      );
  }
};

const usePlaylistObjects = () => {
  const [playlistObjects, dispatchPlaylistObjects] = useReducer(
    playlistObjectsReducer,
    [
      shotsPlaylistObject,
      attacksPlaylistObject,
      playersPlaylistObject,
      decisionsPlaylistObject,
      ...metaPlaylists.map((m) => m.playlistObject),
    ]
  );

  return {
    playlistObjects,
    dispatchPlaylistObjects,
  };
};

export default usePlaylistObjects;

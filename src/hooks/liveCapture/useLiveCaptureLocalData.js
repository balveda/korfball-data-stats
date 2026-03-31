import { useReducer, useEffect } from "react";

import { useLocalStorageState } from "../useLocalStorage";

import {
  UPDATE_MATCH_WITH_KEY_VALUE,
  CREATE_MATCH,
  SAVE_TEAM_COLOURS,
} from "./useLiveCaptureLocalDataTypes";

import { UPDATE_CONFIG } from "./reducers/configsReducerTypes";
import {
  SAVE_NEW_ACTION,
  SAVE_EDIT_ACTION,
  DELETE_LAST_ACTION,
} from "./reducers/actionsReducerTypes";

import configsReducer from "./reducers/configsReducer";
import actionsReducer from "./reducers/actionsReducer";

import { createConfigObjects } from "../../utils/liveCaptureFunctions";

const localKey = "live-capture-data";
export default function useLiveCaptureLocalData() {
  const [localDataStored, setLocalDataStored] = useLocalStorageState(localKey, {
    matches: [],
  });
  const [localData, dispatchLocalData] = useReducer(reducer, localDataStored);
  function reducer(localData, action) {
    switch (action.type) {
      case CREATE_MATCH: {
        return {
          ...localData,
          matches: [...localData.matches, { ...action.payload.newMatchData }],
        };
      }
      case UPDATE_CONFIG: {
        const match = localData.matches.find(
          (m) => m.matchId === action.payload.matchId
        );
        if (!match) return { ...localData };
        const configArray = configsReducer(match.configArray, {
          type: UPDATE_CONFIG,
          payload: action.payload,
        });
        const configObjects = createConfigObjects({
          configArray,
          match,
        });
        return {
          ...localData,
          matches: [
            ...localData.matches.map((match) => {
              return match.matchId === action.payload.matchId
                ? {
                    ...match,
                    configObjects,
                    configArray,
                    captureSoloTeamId:
                      configObjects.matchConfig.captureSoloTeamId,
                  }
                : match;
            }),
          ],
        };
      }

      case UPDATE_MATCH_WITH_KEY_VALUE: {
        const { key, value, matchId } = action.payload;
        return {
          ...localData,
          matches: [
            ...localData.matches.map((match) => {
              return match.matchId === matchId
                ? { ...match, [key]: value }
                : match;
            }),
          ],
        };
      }

      case SAVE_NEW_ACTION: {
        const { newAction, matchId } = action.payload;
        const match = localData.matches.find((m) => m.matchId === matchId);
        if (!match) return localData;
        const newActions = actionsReducer(match.actions, {
          type: action.type,
          payload: {
            newAction,
          },
        });
        return {
          ...localData,
          matches: [
            ...localData.matches.map((match) => {
              return match.matchId === matchId
                ? { ...match, actions: [...newActions] }
                : match;
            }),
          ],
        };
      }

      case SAVE_EDIT_ACTION: {
        const { newAction, matchId } = action.payload;
        const match = localData.matches.find((m) => m.matchId === matchId);
        if (!match) return localData;
        const newActions = actionsReducer(match.actions, {
          type: action.type,
          payload: {
            newAction,
          },
        });
        return {
          ...localData,
          matches: [
            ...localData.matches.map((match) => {
              return match.matchId === matchId
                ? { ...match, actions: [...newActions] }
                : match;
            }),
          ],
        };
      }

      case DELETE_LAST_ACTION: {
        const { deleteActionId, matchId } = action.payload;
        const match = localData.matches.find((m) => m.matchId === matchId);
        if (!match) return localData;
        const newActions = actionsReducer(match.actions, {
          type: action.type,
          payload: {
            deleteActionId,
          },
        });
        return {
          ...localData,
          matches: [
            ...localData.matches.map((match) => {
              return match.matchId === matchId
                ? { ...match, actions: [...newActions] }
                : match;
            }),
          ],
        };
      }

      case SAVE_TEAM_COLOURS: {
        const { team, matchId } = action.payload;
        const match = localData.matches.find((m) => m.matchId === matchId);
        if (!match) return localData;
        return {
          ...localData,
          matches: [
            ...localData.matches.map((match) => {
              return match.matchId === matchId
                ? {
                    ...match,
                    teams: match.teams.map((t) =>
                      t.teamId === team.teamId ? team : t
                    ),
                  }
                : match;
            }),
          ],
        };
      }

      default:
        console.warn(
          "UNKNOWN LIVE CAPTURE LOCAL DATA REDUCER TYPE",
          action.type
        );
        return localData;
    }
  }

  useEffect(() => {
    setLocalDataStored(localData);
  }, [localData, setLocalDataStored]);

  return { localData, dispatchLocalData, localDataStored };
}

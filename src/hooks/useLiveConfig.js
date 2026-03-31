import { useReducer } from "react";
import { teamConfigs, liveCaptureConfigs } from "../data/liveCaptureConfig";

import { SET_CURRENT_CONFIG, PROCESS_DATA_CHANGE } from "./useLiveConfigTypes";

export default function useLiveConfig() {
  const [currentConfig, dispatchCurrentConfig] = useReducer(reducer, [
    ...liveCaptureConfigs,
    ...teamConfigs.map((config) => {
      return { ...config, teamRole: "homeTeam" };
    }),
    ...teamConfigs.map((config) => {
      return { ...config, teamRole: "awayTeam" };
    }),
  ]);
  function reducer(currentConfig, action) {
    switch (action.type) {
      case SET_CURRENT_CONFIG:
        return action.payload.currentConfig;
      case PROCESS_DATA_CHANGE: {
        const { configId, newState } = action.payload;
        return {
          ...currentConfig.map((config) => {
            return config.configId === configId
              ? { ...config, active: newState }
              : config;
          }),
        };
      }
      default:
        console.warn("UNKNOWN LIVE CONFIG REDUCER TYPE", action.type);
        return currentConfig;
    }
  }

  return [currentConfig, dispatchCurrentConfig];
}

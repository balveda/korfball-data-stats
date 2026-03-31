import { SET_CURRENT_CONFIG, UPDATE_CONFIG } from "./configsReducerTypes";

export default function configsReducer(configs, action) {
  switch (action.type) {
    case SET_CURRENT_CONFIG:
      return action.payload.currentConfig;
    case UPDATE_CONFIG: {
      const { configId, active, teamId } = action.payload;
      return [
        ...configs.map((config) => {
          return config.configId === configId &&
            (!teamId || teamId === config.teamId)
            ? { ...config, active: active }
            : config;
        }),
      ];
    }
    default:
      console.warn("UNKNOWN LIVE CONFIG REDUCER TYPE", action.type);
      return configs;
  }
}

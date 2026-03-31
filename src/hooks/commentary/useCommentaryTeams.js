import { useReducer, useEffect } from "react";

import { saveCommentaryTeam, saveWkTeam } from "../../api/apiFunctions";

import {
  SET_BASE_TEAMS,
  UPDATE_TEAM_AND_SAVE,
  CLEAR_TEAM_SAVE_FLAG,
  REVERSE_TEAMS,
  UPDATE_TEAM,
} from "./commentaryTeamTypes";

export default function useCommentaryTeams() {
  const [state, dispatch] = useReducer(reducer, []);
  const updateTeam = state ? state.find((t) => t.saveTeam) : null;
  function reducer(state, action) {
    let updatedTeam;
    switch (action.type) {
      case SET_BASE_TEAMS:
        if (state.length) {
          return [
            action.payload.value.find((t) => t.teamId === state[0].teamId),
            action.payload.value.find((t) => t.teamId === state[1].teamId),
          ];
        } else {
          return [...action.payload.value];
        }
      case UPDATE_TEAM_AND_SAVE:
        updatedTeam = action.payload;
        updatedTeam.saveTeam = true;
        return [
          ...state.map((t) =>
            t.teamId === updatedTeam.teamId ? updatedTeam : t
          ),
        ];
      case UPDATE_TEAM:
        updatedTeam = action.payload;
        return [
          ...state.map((t) =>
            t.teamId === updatedTeam.teamId ? updatedTeam : t
          ),
        ];
      case CLEAR_TEAM_SAVE_FLAG:
        return [
          ...state.map((t) => {
            t.saveTeam = false;
            return t;
          }),
        ];
      case REVERSE_TEAMS:
        return [...[].concat(state).reverse()];
      default:
        console.warn("UNKNOWN TEAMS REDUCER TYPE", action.type);
        return state;
    }
  }

  useEffect(() => {
    if (updateTeam) {
      if (updateTeam.manualInputTeam) {
        saveCommentaryTeam({
          team: updateTeam,
        });
      } else {
        if (Number.isInteger(updateTeam.teamId))
          saveWkTeam({ team: updateTeam });
      }

      dispatch({ type: CLEAR_TEAM_SAVE_FLAG });
    }
  }, [updateTeam]);

  return [state, dispatch];
}

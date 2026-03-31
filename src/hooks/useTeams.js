import { useReducer, useEffect } from "react";

import { saveTeam } from "../api/apiFunctions";

import {
  SET_BASE_TEAMS,
  UPDATE_TEAM_AND_SAVE,
  CLEAR_TEAM_SAVE_FLAG,
} from "./teamsTypes";

export default function useTeams() {
  const [state, dispatch] = useReducer(reducer, null);
  const updateTeam = state ? state.find((t) => t.saveTeam) : null;
  const updateTeamId = updateTeam ? updateTeam.teamId : null;
  function reducer(state, action) {
    let updatedTeam;
    switch (action.type) {
      case SET_BASE_TEAMS:
        return [...action.payload.value];
      case UPDATE_TEAM_AND_SAVE:
        updatedTeam = action.payload.team;
        updatedTeam.saveTeam = true;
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
      default:
        console.warn("UNKNOWN TEAMS REDUCER TYPE", action.type);
        return state;
    }
  }

  useEffect(() => {
    if (updateTeamId) {
      saveTeam({
        team: state.find((t) => t.teamId === updateTeamId),
      });
      dispatch({ type: CLEAR_TEAM_SAVE_FLAG });
    }
  }, [updateTeamId, state]);

  return [state, dispatch];
}

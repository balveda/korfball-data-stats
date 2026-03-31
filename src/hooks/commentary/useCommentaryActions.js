import React from "react";

import {
  SET_FILTER_OBJECT,
  SET_FILTER_VIEW,
  SET_FILTER_TEAMID,
} from "./commentaryActionsTypes";

export default function useCommentaryActions(initialState) {
  const [commentaryActionsFilter, dispatchCommentaryActionsFilter] =
    React.useReducer(reducer, initialState);
  function reducer(commentaryActionsFilter, action) {
    switch (action.type) {
      case SET_FILTER_OBJECT:
        return { ...action.payload.filterObject };
      case SET_FILTER_VIEW:
        return {
          ...commentaryActionsFilter,
          filterView: action.payload.filterView,
        };
      case SET_FILTER_TEAMID:
        return {
          ...commentaryActionsFilter,
          filterTeamId: action.payload.filterTeamId,
        };
      default:
        console.warn("UNKNOWN COMMENTARY ACTIONS REDUCER TYPE", action.type);
        return { ...commentaryActionsFilter };
    }
  }

  return [commentaryActionsFilter, dispatchCommentaryActionsFilter];
}

import { useReducer } from "react";

import { UPDATE_CURRENT_ACTION_INDEX } from "./allActionsTypes";

export default function useActionIndex(initialState) {
  const [currentActionIndex, dispatchCurrentActionIndex] = useReducer(
    reducer,
    initialState
  );
  function reducer(currentActionIndex, action) {
    switch (action.type) {
      case UPDATE_CURRENT_ACTION_INDEX:
        return action.payload.value ? action.payload.value : currentActionIndex;
      default:
        console.warn("UNKNOWN ACTIONS REDUCER TYPE", action.type);
        return currentActionIndex;
    }
  }

  return {
    currentActionIndex,
    dispatchCurrentActionIndex,
  };
}

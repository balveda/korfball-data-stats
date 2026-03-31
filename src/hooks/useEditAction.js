import { useReducer } from "react";

import { wizzardDataInputs } from "../data/wizzardDataInputs";

import {
  PROCESS_DATA_CHANGE,
  CANCEL_EDIT_ACTION,
  MOVE_ACTION_TO_NOW,
  SET_SAVE_ACTION,
} from "./editActionTypes";

export default function useEditAction({
  allActions,
  teams,
  basePlayers,
  competition,
  actionToEdit,
}) {
  const [editActionState, dispatchEditActionState] = useReducer(reducer, {
    ...actionToEdit,
  });
  function reducer(editActionState, action) {
    switch (action.type) {
      case SET_SAVE_ACTION:
        return { ...editActionState, saveAction: action.payload.readyToSave };
      case PROCESS_DATA_CHANGE: {
        const assistPlayerId = editActionState.assistPlayerId;
        const dataInput = wizzardDataInputs.find(
          (d) => d.input === action.payload.input
        );
        const updatedAction = dataInput.decorate.decorateAction({
          action: editActionState,
          player:
            action.payload.value === "none"
              ? { option: "none" }
              : basePlayers.find((p) => p.playerId === action.payload.value),
          team: teams.find((t) => t.teamId === action.payload.value),
          actions: allActions,
          playedSeconds: editActionState.createdAt,
          value: action.payload.value,
          competition,
        });
        if (
          assistPlayerId &&
          updatedAction.shootingPlayerId === assistPlayerId
        ) {
          updatedAction.assistPlayerId = "none";
          updatedAction.assistName = null;
        }
        updatedAction.freePassPending =
          updatedAction.whistleType === "freePass";
        updatedAction.penaltyPending = updatedAction.whistleType === "penalty";
        return { ...updatedAction };
      }
      case MOVE_ACTION_TO_NOW:
        return {
          ...editActionState,
          createdAt: action.payload.value
            ? action.payload.value
            : editActionState.createdAt,
        };
      case CANCEL_EDIT_ACTION:
        return null;
      default:
        console.warn("UNKNOWN EDIT ACTION REDUCER TYPE", action.type);
        return editActionState;
    }
  }
  return { editActionState, dispatchEditActionState };
}

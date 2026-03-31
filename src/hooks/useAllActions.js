import { useState, useReducer, useEffect } from "react";

import { saveAction, deleteAction } from "../api/apiFunctions";

import {
  SET_ACTIONS,
  SAVE_NEW_ACTION,
  DELETE_LAST_ACTION,
  SAVE_EDIT_ACTION,
} from "./allActionsTypes";

export default function useAllActions(initialState) {
  const [savedActionIds, setSavedActionIds] = useState();
  const [allActions, dispatchAllActions] = useReducer(reducer, initialState);
  function reducer(allActions, action) {
    // console.info("actions reducer", action.type, action.payload);
    switch (action.type) {
      case SET_ACTIONS:
        return [...action.payload.value];
      case SAVE_NEW_ACTION:
        if (
          !allActions.find((s) => s.actionId === action.payload.value.actionId)
        ) {
          return [...allActions, { ...action.payload.value }];
        } else {
          return [...allActions];
        }
      case SAVE_EDIT_ACTION:
        if (
          allActions.find((a) => a.actionId === action.payload.value.actionId)
        ) {
          return [
            ...allActions.map((a) =>
              a.actionId === action.payload.value.actionId
                ? action.payload.value
                : a
            ),
          ];
        } else {
          console.warn(
            "REJECTED SAVE EDIT ACTION - ACTIONID NOT IN ACTIONS",
            action.payload
          );
          return [...allActions];
        }
      case DELETE_LAST_ACTION:
        if (allActions.find((a) => a.actionId === action.payload.value)) {
          return [
            ...allActions.filter((a) => a.actionId !== action.payload.value),
          ];
        } else {
          console.warn("REJECTING CALL TO DELETE LAST ACTION", action);
          return [...allActions];
        }

      default:
        console.warn("UNKNOWN ACTIONS REDUCER TYPE", action.type);
        return [...allActions];
    }
  }

  // save and delete actions
  useEffect(() => {
    if (allActions.length) {
      if (!savedActionIds) {
        if (allActions.length === 1) {
          saveAction({
            action: allActions[0],
          });
        }
        setSavedActionIds(allActions.map((a) => a.actionId));
        return;
      }
      let actionsToUpdate = [];

      if (savedActionIds && savedActionIds.length < allActions.length) {
        const actionsToSave = allActions.filter(
          (a) => !savedActionIds.includes(a.actionId)
        );

        if (
          actionsToSave.length === 1 &&
          actionsToSave[0].insertAtLastClockedStopped
        ) {
          const actionToInsert = actionsToSave[0];
          const lastClockStoppedAction = [...allActions]
            .reverse()
            .find(
              (a) =>
                a.clockStatus === "clockStopped" &&
                a.actionId !== actionToInsert.actionId
            );

          const actionsToEditActionIndex = lastClockStoppedAction
            ? allActions.filter((a) => {
                return (
                  a.actionIndex > lastClockStoppedAction.actionIndex &&
                  a.actionId !== actionToInsert.actionId
                );
              })
            : null;

          if (actionsToEditActionIndex && lastClockStoppedAction) {
            actionToInsert.actionIndex = lastClockStoppedAction.actionIndex + 1;
            actionToInsert.matchTime = lastClockStoppedAction.matchTime;
            actionToInsert.matchTimeInPeriod =
              lastClockStoppedAction.matchTimeInPeriod;
            actionToInsert.attackIndex = lastClockStoppedAction.attackIndex;
            actionToInsert.createdAt = lastClockStoppedAction.createdAt + 0.001;
            actionToInsert.addToMatchTime = 0;
            actionToInsert.actionDuration = 0;
            actionsToEditActionIndex.forEach((actionToEdit, index) => {
              actionToEdit.actionIndex =
                lastClockStoppedAction.actionIndex + 2 + index;
              actionsToUpdate.push(actionToEdit);
            });
          }
        }
        actionsToSave.forEach((action) => {
          saveAction({ action });
        });
        actionsToUpdate.forEach((action) => {
          saveAction({ action });
        });
        setSavedActionIds([
          ...savedActionIds,
          ...actionsToSave.map((a) => a.actionId),
        ]);
        if (actionsToUpdate.length) {
          // only applies after insertAtLastClockedStopped
          dispatchAllActions({
            type: SET_ACTIONS,
            payload: {
              value: [
                ...allActions
                  .map((action) => {
                    const replaceAction = actionsToUpdate.find(
                      (a) => a.actionId === action.actionId
                    );
                    return replaceAction ? replaceAction : action;
                  })
                  .sort((a, b) => a.actionIndex - b.actionIndex),
              ],
            },
          });
        }
      }
      if (savedActionIds && savedActionIds.length > allActions.length) {
        const actionIdsToDelete = savedActionIds.filter(
          (a) => !allActions.find((action) => action.actionId === a)
        );
        setSavedActionIds(
          savedActionIds.filter((a) => !actionIdsToDelete.includes(a))
        );
        actionIdsToDelete.forEach((deleteActionId) => {
          deleteAction({ deleteActionId });
        });
      }
    }
  }, [allActions, savedActionIds, setSavedActionIds]);
  return {
    allActions,
    dispatchAllActions,
  };
}

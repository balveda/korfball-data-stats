import { useReducer } from "react";

import { wizzardDataInputs } from "../data/wizzardDataInputs";

import {
  SET_BASE_WIZZARD_STATE,
  PROCESS_WIZZARD_COMMAND,
  PROCESS_DATA_INPUT,
  RESET_WIZZARD,
  CANCEL_CURRENT_INPUT,
  GO_BACK_ON_CURRENT_INPUT,
  FORCE_ACTION_TYPE,
  PROCESS_PENDING_SUB,
  ADD_NEW_ACTION_TO_WIZZARD,
} from "./wizzardTypes";

import { wizzardCommands } from "../data/wizzardCommands";

export default function useWizzardState(initialBaseAction) {
  const [wizzardState, dispatchWizzardState] = useReducer(
    reducer,
    initialBaseAction ? initialBaseAction : []
  );
  function reducer(wizzardState, action) {
    let newWizzardState;
    let actionType;
    let currentInputIndex;
    switch (action.type) {
      case SET_BASE_WIZZARD_STATE:
        return [...action.payload.wizzardState];
      case ADD_NEW_ACTION_TO_WIZZARD:
        return [...wizzardState, action.payload.newAction];
      case FORCE_ACTION_TYPE:
        return [...wizzardState];
      case PROCESS_WIZZARD_COMMAND: {
        const {
          teams,
          allActions,
          match,
          wizzardCommand,
          insertAtLastClockedStopped,
          createdAt,
          competition,
        } = action.payload;
        const command = wizzardCommands.find(
          (c) => c.wizzardCommand === wizzardCommand
        );
        if (command && command.decorate) {
          const newAction = command.decorate.decorateAction({
            action: { ...wizzardState[wizzardState.length - 1] },
            actions: allActions,
            match,
            teams,
            competition,
          });
          newAction.insertAtLastClockedStopped = insertAtLastClockedStopped;
          newAction.actionType = newAction.actionType
            ? newAction.actionType
            : wizzardCommand;
          newAction.createdAt = createdAt;
          newAction.realTimeCreatedAt = Date.now();
          const newDataInputs = wizzardDataInputs.filter(
            (d) =>
              d.actionType === newAction.actionType ||
              (["freePass", "penaltyShot"].includes(newAction.actionType) &&
                d.actionType === "shot")
          );
          if (!newDataInputs.length) {
            newAction.saveAction = true;
          }
          if (!newAction.saveAction || newDataInputs.length) {
            newAction.currentInputIndex = newDataInputs[0].inputIndex;
            newAction.currentInputType = newDataInputs[0].input;
          }
          return [...wizzardState, { ...newAction }];
        } else {
          return [...wizzardState];
        }
      }
      case PROCESS_DATA_INPUT: {
        actionType = action.payload.value.actionType;
        const { allActions, competition } = action.payload;
        currentInputIndex = wizzardState.length
          ? wizzardState[wizzardState.length - 1].currentInputIndex
          : null;
        const dataInputObject = wizzardDataInputs.find(
          (d) =>
            (d.actionType === actionType ||
              (["freePass", "penaltyShot"].includes(actionType) &&
                d.actionType === "shot")) &&
            d.inputIndex === currentInputIndex
        );

        const newAction = dataInputObject.decorate.decorateAction({
          action: { ...wizzardState[wizzardState.length - 1] },
          player: action.payload.value,
          team: action.payload.value,
          value: action.payload.value.option,
          playedSeconds: action.payload.playedSeconds,
          competition,
          actions: allActions,
        });
        const nextDataInput = wizzardDataInputs.find((d) => {
          return (
            d.actionType === actionType &&
            d.inputIndex > currentInputIndex &&
            (!d.check || d.check.showInput({ action: newAction }))
          );
        });
        if (nextDataInput) {
          newAction.currentInputIndex = nextDataInput.inputIndex;
          newAction.currentInputType = nextDataInput.input;
        } else {
          newAction.saveAction = true;
        }
        newWizzardState = JSON.parse(
          JSON.stringify([...wizzardState, newAction])
        );
        return [...newWizzardState];
      }
      case CANCEL_CURRENT_INPUT:
        return [];
      case GO_BACK_ON_CURRENT_INPUT:
        currentInputIndex = wizzardState.length
          ? wizzardState[wizzardState.length - 1].currentInputIndex
          : null;
        if (
          currentInputIndex &&
          action.payload.currentInputIndex === currentInputIndex
        ) {
          if (wizzardState.length > 1) {
            wizzardState.pop();
            newWizzardState = [...wizzardState];
            const newAction = newWizzardState[newWizzardState.length - 1];
            const nextDataInput = wizzardDataInputs.find((d) => {
              return (
                d.actionType === actionType &&
                d.inputIndex > newAction.currentInputIndex &&
                (!d.check || d.check.showInput({ action: newAction }))
              );
            });
            if (nextDataInput) {
              newAction.currentInputIndex = nextDataInput.inputIndex;
            }
            return [...newWizzardState];
          } else {
            return [];
          }
        } else {
          console.warn(
            "REJECTING GO BACK ON CURRENT INPUT AS WRONG CURRENTINPUTINDEX",
            action,
            wizzardState
          );
          return [...wizzardState];
        }
      case RESET_WIZZARD:
        return [];
      case PROCESS_PENDING_SUB:
        return [...wizzardState, { ...action.payload.value, saveAction: true }];
      default:
        console.warn("UNKNOWN WIZZARD REDUCER TYPE", action.type);
        return [...wizzardState];
    }
  }

  return [wizzardState, dispatchWizzardState];
}

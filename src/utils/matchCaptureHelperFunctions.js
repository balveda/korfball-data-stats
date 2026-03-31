import { getWkApiMatch } from "../api/apiFunctions";

import { createBaseAction } from "./wizzardFunctions";
import {
  SET_SAVE_ACTION,
  PROCESS_DATA_CHANGE,
} from "./../hooks/editActionTypes";

export const handleGetLivePendingSubs = async ({
  wkMatchId,
  competitionId,
  seniorInternationalMatch,
  setPendingSubs,
}) => {
  const response = getWkApiMatch({
    matchId: wkMatchId,
    competitionId,
    seniorInternationalMatch,
  });
  if (response) {
    const { error } = response;
    if (error) {
      console.error(error);
      return false;
    }
    setPendingSubs(response.actions?.filter((a) => a.type === "substitution"));
    return true;
  } else {
    return false;
  }
};

export const getActivePendingSubs = ({ pendingSubs, allActions, players }) => {
  pendingSubs.forEach((pendingSub) => {
    const playerIn = players.find(
      (p) => p.clonePlayerId === pendingSub.playerInId
    );
    if (playerIn) {
      pendingSub.playerInId = playerIn.playerId;
      pendingSub.teamId = playerIn.teamId;
      pendingSub.substitutionTeamId = playerIn.teamId;
    }
    const playerOut = players.find(
      (p) => p.clonePlayerId === pendingSub.playerOutId
    );
    if (playerOut) {
      pendingSub.playerOutId = playerOut.playerId;
    }
    pendingSub.actionType = "substitution";
  });

  const completedSubs = allActions.filter(
    (action) => action.actionType === "substitution"
  );

  completedSubs.forEach((completedSub) => {
    const completedPendingSub = pendingSubs.find((subAction) => {
      return (
        !subAction.completed &&
        subAction.playerInId === completedSub.playerInId &&
        subAction.playerOutId === completedSub.playerOutId
      );
    });
    if (completedPendingSub) {
      completedPendingSub.completed = true;
    }
  });
  return {
    activePendingSubs: pendingSubs.filter((s) => !s.completed),
    compeletedPendingSubs: pendingSubs.filter((s) => s.completed),
  };
};

export const updateEditActionState = ({
  editActionState,
  teams,
  players,
  dispatchEditActionState,
  displayDataInputs,
  match,
  allActions,
}) => {
  let editedAction = createBaseAction({
    match,
    actions: [
      ...allActions.filter((a) => a.actionId !== editActionState.actionId),
    ],
  });

  let testInputIndex = 1;
  if (editActionState) {
    displayDataInputs.forEach((d) => {
      d.valueRequired = false;
      const statValue = editActionState[d.valueField];
      if (
        testInputIndex === d.inputIndex &&
        (!editedAction.saveAction ||
          (d.valueField === "shotPossession" && editActionState.goal))
      ) {
        switch (d.inputType) {
          case "player":
            if (statValue) {
              const player =
                statValue === "none"
                  ? { option: "none" }
                  : players.find((p) => p.playerId === statValue);
              editedAction = d.decorate.decorateAction({
                action: editedAction,
                player,
              });
            } else {
              d.valueRequired = true;
              testInputIndex = 99;
            }
            break;
          case "string":
            if (statValue) {
              editedAction = d.decorate.decorateAction({
                action: editedAction,
                value: statValue,
                playedSeconds: editActionState.createdAt,
              });
            } else {
              d.valueRequired = true;
              testInputIndex = 99;
            }
            break;
          case "team":
            if (statValue) {
              const team = teams.find((p) => p.teamId === statValue);
              editedAction = d.decorate.decorateAction({
                action: editedAction,
                team,
              });
            } else {
              d.valueRequired = true;
              testInputIndex = 99;
            }

            break;
          default:
        }
        const nextDataInput = displayDataInputs.find((d) => {
          return (
            d.inputIndex > testInputIndex &&
            (!d.check || d.check.showInput({ action: editedAction }))
          );
        });
        if (nextDataInput) {
          testInputIndex = nextDataInput.inputIndex;
        } else {
          if (!displayDataInputs.find((o) => o.valueRequired)) {
            editedAction.saveAction = true;
          }
        }
      } else {
        if (statValue) {
          dispatchEditActionState({
            type: PROCESS_DATA_CHANGE,
            payload: {
              value: null,
              input: d.input,
              dataInputs: displayDataInputs,
            },
          });
        }
      }
    });
    const readyToSave = !displayDataInputs.find((d) => d.valueRequired);
    if (editActionState.saveAction !== readyToSave) {
      dispatchEditActionState({
        type: SET_SAVE_ACTION,
        payload: {
          readyToSave,
        },
      });
    }
  }
};

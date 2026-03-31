import { matchKeyboardCodes } from "../data/matchKeyboardCodes";
import { navigationTypes } from "./getNavigationTypes";

import { CANCEL_UI_COMPONENTS } from "../context/uiStateTypes";
import {
  PLAY_VIDEO,
  PAUSE_VIDEO,
  TOGGLE_PLAY_PAUSE,
  RESUME_SPEED_AFTER_INPUT,
} from "../hooks/videoStateTypes";
import { CANCEL_CURRENT_INPUT } from "../hooks/wizzardTypes";

import { getNavigationSeekToTime } from "./videoStateFunctions";
import { getPayloadForWizzardStateFromSlotNumber } from "./wizzardFunctions";

export const processMatchKeyPress = ({
  keyEvent,
  videoState,
  showToast,
  allActions,
  currentActionIndex,
  wizzardState,
  dispatchWizzardState,
  dispatchVideoState,
  handleSeekTo,
  handleGetLivePendingSubs,
  pageMode,
  dispatchUiState,
  timeNow,
  currentNavigationTeamId,
  currentNavigationType,
  match,
  setPendingSubs,
  teams,
  players,
  competition,
}) => {
  if (keyEvent.repeat || keyEvent.ctrlKey || keyEvent.altKey) return;
  const keyCodes = matchKeyboardCodes.filter(
    (c) =>
      c.code === keyEvent.code &&
      (!c.check || c.check.active({ pageMode, videoState }))
  );
  if (!keyCodes.length) return;
  keyCodes.forEach((keyCode) => {
    let cancelKeyAction = false;
    if (keyCode.description && !keyCode.suppressToast) {
      showToast({
        toastText: `${keyCode.keyShortcutLabel} - ${keyCode.description}`,
      });
    }
    let currentNavigationTypeObject;
    let seekLabel;
    const lastAction = allActions.length
      ? allActions[allActions.length - 1]
      : null;
    const lastActionId = lastAction ? lastAction.actionId : null;
    const lastActionTime = lastAction ? lastAction.createdAt : null;
    const currentAction = allActions.find(
      (a) => a.actionIndex === currentActionIndex
    );
    const currentActionId = currentAction ? currentAction.actionId : null;

    let payload;
    let seekToTime;

    switch (keyCode.seekTo) {
      case "lastActionTime":
        seekToTime = lastActionTime;
        break;
      case "prevNavTypeTime":
        currentNavigationTypeObject = navigationTypes.find(
          (n) => n.type === currentNavigationType
        );
        seekLabel =
          currentNavigationTypeObject &&
          !currentNavigationTypeObject.timeNavigation &&
          currentNavigationTypeObject.labels
            ? currentNavigationTypeObject.labels[0]
            : null;
        seekToTime = currentNavigationTypeObject.commandTypes
          ? getNavigationSeekToTime({
              allActions,
              currentNavigationTeamId,
              commandType: currentNavigationTypeObject.commandTypes[0],
              videoState,
            })
          : videoState.playedSeconds + currentNavigationTypeObject.values[0];
        break;
      case "nextNavTypeTime":
        currentNavigationTypeObject = navigationTypes.find(
          (n) => n.type === currentNavigationType
        );
        seekLabel =
          currentNavigationTypeObject &&
          !currentNavigationTypeObject.timeNavigation &&
          currentNavigationTypeObject.labels
            ? currentNavigationTypeObject.labels[1]
            : null;
        seekToTime = currentNavigationTypeObject.commandTypes
          ? getNavigationSeekToTime({
              allActions,
              currentNavigationTeamId,
              commandType: currentNavigationTypeObject.commandTypes[1],
              videoState,
            })
          : videoState.playedSeconds + currentNavigationTypeObject.values[1];
        break;
      default:
    }
    switch (keyCode.payload) {
      case "hideWizzard":
        payload = { hideWizzard: true };
        break;
      case "getLiveData":
        handleGetLivePendingSubs({
          wkMatchId: match.wkMatchId,
          competitionId: match.competitionId,
          seniorInternationalMatch: match.seniorInternationalMatch,
          setPendingSubs,
        });
        cancelKeyAction = true;
        break;
      case "editLastActionId":
      case "deleteLastActionId":
        if (currentActionId === lastActionId) {
          payload = {
            editActionId: lastActionId,
          };
        } else {
          cancelKeyAction = true;
          console.warn(
            "rejected edit/delete last action as this is not the current action"
          );
        }
        break;
      case "currentInputIndex":
        payload = {
          currentInputIndex: wizzardState.length
            ? wizzardState[wizzardState.length - 1].currentInputIndex
            : null,
        };
        break;
      default:
    }
    if (cancelKeyAction) return;
    if (keyCode.slotNumber) {
      const payloadAndType = getPayloadForWizzardStateFromSlotNumber({
        slotNumber: keyCode.slotNumber,
        wizzardState,
        allActions,
        players,
        teams,
        match,
        playedSeconds: videoState.playedSeconds,
        competition,
      });
      if (payloadAndType) {
        dispatchWizzardState(payloadAndType);
      }
    } else {
      switch (keyCode.commandDomain) {
        case "uiState":
          dispatchUiState({
            type: keyCode.keyCommand,
            payload,
          });
          if (
            keyCode.keyCommand === CANCEL_UI_COMPONENTS &&
            pageMode === "capture"
          ) {
            dispatchWizzardState({
              type: CANCEL_CURRENT_INPUT,
            });
            dispatchVideoState({
              type: RESUME_SPEED_AFTER_INPUT,
            });
          }
          break;
        case "videoState":
          if (keyCode.keyCommand === TOGGLE_PLAY_PAUSE) {
            if (videoState.playing) {
              dispatchVideoState({
                type: PAUSE_VIDEO,
                lastKeyCommand: keyCode.keyCommand,
              });
            } else {
              dispatchVideoState({
                type: PLAY_VIDEO,
                lastKeyCommand: keyCode.keyCommand,
              });
            }
          } else {
            dispatchVideoState({
              type: keyCode.keyCommand,
              lastKeyCommand: keyCode.keyCommand,
            });
          }
          break;
        case "seekToTime":
          handleSeekTo({
            seekToTime,
            seekNotification: {
              seekFromTime: videoState.playedSeconds,
              seekToTime: seekToTime,
              seekRealTime: timeNow,
              seekType: "keyboard",
              keyCode: keyCode,
              seekLabel,
            },
          });
          break;
        case "wizzardState":
          dispatchWizzardState({
            type: keyCode.keyCommand,
            payload,
          });
          break;

        default:
          console.warn("UNRECOGNISED COMMAND DOMAIN", keyCode);
      }
    }
  });
};

export const processPlaylistKeyPress = ({ keyEvent, goToAction }) => {
  if (keyEvent.repeat || keyEvent.ctrlKey || keyEvent.altKey) return;
  switch (keyEvent.code) {
    case "KeyD":
    case "ArrowLeft": {
      goToAction({ direction: "previous" });
      break;
    }
    case "KeyF":
    case "ArrowRight": {
      goToAction({ direction: "next", skipCurrent: true });
      break;
    }
    default:
  }
};

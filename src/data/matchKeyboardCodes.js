import {
  TOGGLE_PLAY_PAUSE,
  SKIP_BACK_BY_NAV_TYPE,
  SKIP_FORWARD_BY_NAV_TYPE,
  SLOW_DOWN,
  SPEED_UP,
  SEEK_TO_SECONDS,
  DECREASE_SKIP_STEP,
  INCREASE_SKIP_STEP,
} from "../hooks/videoStateTypes";

import { GO_BACK_ON_CURRENT_INPUT } from "../hooks/wizzardTypes";

import {
  SELECT_INPUT_SLOT_1,
  SELECT_INPUT_SLOT_2,
  SELECT_INPUT_SLOT_3,
  SELECT_INPUT_SLOT_4,
  SELECT_INPUT_SLOT_5,
  SELECT_INPUT_SLOT_6,
} from "./wizzardInputLabels";

import {
  HIDE_WIZZARD,
  TAB_PANEL_LEFT,
  TAB_PANEL_RIGHT,
  TOGGLE_ACTIONS_TABLE,
  CANCEL_UI_COMPONENTS,
  TOGGLE_SHOW_ALL_DIVISIONS,
  TOGGLE_SHOW_WIZZARD_MENU,
  TOGGLE_SHOW_PENDING_SUBS,
  TOGGLE_SHOW_KEYBOARD_SHORTCUTS,
  TOGGLE_SHOW_EDIT_ACTION_PANEL,
} from "../context/uiStateTypes";

export const matchKeyboardCodes = [
  {
    code: "Escape",
    keyShortcutLabel: "Esc",
    commandDomain: "uiState",
    tutorialDomain: "wizzardInput",
    keyCommand: CANCEL_UI_COMPONENTS,
    description: "close components/cancel input",
    suppressToast: true,
  },

  {
    code: "NumpadEnter",
    keyShortcutLabel: "enter",
    keyCommand: "submitInput",
    description: "enter",
    commandDomain: null,
    tutorialDomain: null,
    check: {
      active() {
        return true;
      },
      hide() {
        return true;
      },
    },
  },
  {
    code: "ArrowDown",
    keyShortcutLabel: "↓",
    keyboardContext: "video",
    commandDomain: "videoState",
    tutorialDomain: "videoState",
    keyCommand: DECREASE_SKIP_STEP,
    description: "decrease skip step",
  },
  {
    code: "KeyV",
    keyShortcutLabel: "V",
    commandDomain: "videoState",
    tutorialDomain: "videoState",
    keyCommand: DECREASE_SKIP_STEP,
    description: "decrease skip step",
  },
  {
    code: "ArrowUp",
    keyShortcutLabel: "↑",
    keyboardContext: "video",
    commandDomain: "videoState",
    tutorialDomain: "videoState",
    keyCommand: INCREASE_SKIP_STEP,
    description: "increase skip step",
  },
  {
    code: "KeyR",
    keyShortcutLabel: "R",
    commandDomain: "videoState",
    tutorialDomain: "videoState",
    keyCommand: INCREASE_SKIP_STEP,
    description: "increase skip step",
  },
  {
    code: "KeyH",
    keyShortcutLabel: "H",
    commandDomain: "uiState",
    tutorialDomain: "uiState",
    keyCommand: HIDE_WIZZARD,
    description: "temporarily hide capture",
    payload: "hideWizzard",
    suppressToast: true,
  },
  {
    code: "KeyY",
    keyShortcutLabel: "Y",
    commandDomain: "uiState",
    tutorialDomain: "uiState",
    keyCommand: TOGGLE_SHOW_ALL_DIVISIONS,
    description: "show/hide all divisions",
    payload: "allDivisions",
  },
  {
    code: "KeyC",
    keyShortcutLabel: "C",
    commandDomain: "wizzardInput",
    tutorialDomain: "wizzardInput",
    description: "get data from api",
    payload: "getLiveData",
  },
  {
    code: "ArrowLeft",
    keyShortcutLabel: "←",
    keyboardContext: "video",
    commandDomain: "seekToTime",
    tutorialDomain: "videoState",
    keyCommand: SKIP_BACK_BY_NAV_TYPE,
    description: "skip back by current step amount",
    seekTo: "prevNavTypeTime",
  },
  {
    code: "KeyD",
    keyShortcutLabel: "D",
    commandDomain: "seekToTime",
    tutorialDomain: "videoState",
    keyCommand: SKIP_BACK_BY_NAV_TYPE,
    description: "skip back by current step amount",
    seekTo: "prevNavTypeTime",
  },
  {
    code: "ArrowRight",
    keyShortcutLabel: "→",
    keyboardContext: "video",
    commandDomain: "seekToTime",
    tutorialDomain: "videoState",
    keyCommand: SKIP_FORWARD_BY_NAV_TYPE,
    description: "skip forward by current step amount",
    seekTo: "nextNavTypeTime",
  },
  {
    code: "KeyF",
    keyShortcutLabel: "F",
    commandDomain: "seekToTime",
    tutorialDomain: "videoState",
    keyCommand: SKIP_FORWARD_BY_NAV_TYPE,
    description: "skip forward by current step amount",
    seekTo: "nextNavTypeTime",
  },
  {
    code: "Backspace",
    keyShortcutLabel: "⌫",
    commandDomain: "wizzardState",
    tutorialDomain: "wizzardInput",
    keyCommand: GO_BACK_ON_CURRENT_INPUT,
    payload: "currentInputIndex",
    description: "go back on current input",
    check: {
      active() {
        return true;
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "Space",
    keyShortcutLabel: "space",
    commandDomain: "videoState",
    tutorialDomain: "videoState",
    keyCommand: TOGGLE_PLAY_PAUSE,
    description: "play/pause video",
    check: {
      active({ videoState }) {
        return !videoState.localVideo;
      },
      hide() {
        return false;
      },
    },
  },

  {
    code: "BracketLeft",
    keyShortcutLabel: "[",
    commandDomain: "uiState",
    tutorialDomain: "uiState",
    keyCommand: TAB_PANEL_LEFT,
    description: "tab left through information panels",
  },
  {
    code: "BracketRight",
    keyShortcutLabel: "]",
    commandDomain: "uiState",
    tutorialDomain: "uiState",
    keyCommand: TAB_PANEL_RIGHT,
    description: "tab right through information panels",
  },
  {
    code: "KeyE",
    keyShortcutLabel: "E",
    commandDomain: "seekToTime",
    tutorialDomain: "videoState",
    keyCommand: SEEK_TO_SECONDS,
    description: "skip to last recorded action",
    seekTo: "lastActionTime",
  },
  {
    code: "Delete",
    keyShortcutLabel: "Del",
    commandDomain: "uiState",
    tutorialDomain: "uiState",
    keyCommand: TOGGLE_SHOW_EDIT_ACTION_PANEL,
    description: "show delete last action dialog",
    payload: "deleteLastActionId",
    check: {
      active() {
        return true;
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "KeyA",
    keyShortcutLabel: "A",
    commandDomain: "videoState",
    tutorialDomain: "videoState",
    keyCommand: SLOW_DOWN,
    description: "slow down",
  },
  {
    code: "KeyS",
    keyShortcutLabel: "S",
    commandDomain: "videoState",
    tutorialDomain: "videoState",
    keyCommand: SPEED_UP,
    description: "speed up",
  },
  {
    code: "KeyN",
    keyShortcutLabel: "N",
    commandDomain: "uiState",
    tutorialDomain: "uiState",
    keyCommand: TOGGLE_SHOW_EDIT_ACTION_PANEL,
    description: "edit last recorded action",
    payload: "editLastActionId",
  },
  {
    code: "KeyI",
    keyShortcutLabel: "I",
    commandDomain: "uiState",
    tutorialDomain: "uiState",
    keyCommand: TOGGLE_ACTIONS_TABLE,
    description: "show/hide recent actions",
  },
  {
    code: "KeyP",
    keyShortcutLabel: "P",
    commandDomain: "uiState",
    tutorialDomain: "uiState",
    keyCommand: TOGGLE_SHOW_PENDING_SUBS,
    suppressToast: true,
    description: "show pending substitutes",
  },
  {
    code: "KeyT",
    keyShortcutLabel: "T",
    commandDomain: "uiState",
    tutorialDomain: "uiState",
    keyCommand: TOGGLE_SHOW_KEYBOARD_SHORTCUTS,
    description: "show/hide keyboard controls",
  },
  {
    code: "KeyO",
    keyShortcutLabel: "O",
    commandDomain: "uiState",
    tutorialDomain: "uiState",
    keyCommand: TOGGLE_SHOW_WIZZARD_MENU,
    description: "show capture control panel",
    suppressToast: true,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "Digit1",
    alias: SELECT_INPUT_SLOT_1,
    slotNumber: 1,
    numberSet: 1,
    keyShortcutLabel: "1",
    commandDomain: "wizzardInput",
    tutorialDomain: "wizzardInput",
    description: "select option in slot 1",
    describeOutcome: true,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "Digit2",
    alias: SELECT_INPUT_SLOT_2,
    slotNumber: 2,
    numberSet: 1,
    keyShortcutLabel: "2",
    commandDomain: "wizzardInput",
    tutorialDomain: "wizzardInput",
    description: "select option in slot 2",
    describeOutcome: true,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "Digit3",
    alias: SELECT_INPUT_SLOT_3,
    slotNumber: 3,
    numberSet: 1,
    keyShortcutLabel: "3",
    commandDomain: "wizzardInput",
    tutorialDomain: "wizzardInput",
    description: "select option in slot 3",
    describeOutcome: true,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "Digit4",
    alias: SELECT_INPUT_SLOT_4,
    slotNumber: 4,
    numberSet: 1,
    keyShortcutLabel: "4",
    commandDomain: "wizzardInput",
    tutorialDomain: "wizzardInput",
    description: "select option in slot 4",
    describeOutcome: true,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "Digit5",
    alias: SELECT_INPUT_SLOT_5,
    slotNumber: 5,
    numberSet: 1,
    keyShortcutLabel: "5",
    commandDomain: "wizzardInput",
    tutorialDomain: "wizzardInput",
    description: "select option in slot 5",

    describeOutcome: true,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "KeyJ",
    alias: SELECT_INPUT_SLOT_1,
    slotNumber: 1,
    numberSet: 2,
    keyShortcutLabel: "J",
    commandDomain: "wizzardInput",
    tutorialDomain: "wizzardInput",
    description: "select option in slot 1",
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "KeyK",
    alias: SELECT_INPUT_SLOT_2,
    slotNumber: 2,
    numberSet: 2,
    keyShortcutLabel: "K",
    commandDomain: "wizzardInput",
    tutorialDomain: "wizzardInput",
    description: "select option in slot 2",
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "KeyL",
    alias: SELECT_INPUT_SLOT_3,
    slotNumber: 3,
    numberSet: 2,
    keyShortcutLabel: "L",
    commandDomain: "wizzardInput",
    tutorialDomain: "wizzardInput",
    description: "select option in slot 3",
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "Semicolon",
    alias: SELECT_INPUT_SLOT_4,
    slotNumber: 4,
    numberSet: 2,
    keyShortcutLabel: ";",
    commandDomain: "wizzardInput",
    tutorialDomain: "wizzardInput",
    description: "select option in slot 4",
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "Quote",
    alias: SELECT_INPUT_SLOT_5,
    slotNumber: 5,
    keyShortcutLabel: "'",
    commandDomain: "wizzardInput",
    tutorialDomain: "wizzardInput",
    description: "select option in slot 5",
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide({ pageMode }) {
        return pageMode !== "capture";
      },
    },
  },
  {
    code: "Numpad1",
    alias: SELECT_INPUT_SLOT_1,
    slotNumber: 1,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide() {
        return false;
      },
    },
  },
  {
    code: "Numpad2",
    alias: SELECT_INPUT_SLOT_2,
    slotNumber: 2,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide() {
        return false;
      },
    },
  },
  {
    code: "Numpad3",
    alias: SELECT_INPUT_SLOT_3,
    slotNumber: 3,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide() {
        return false;
      },
    },
  },
  {
    code: "Numpad4",
    alias: SELECT_INPUT_SLOT_4,
    slotNumber: 4,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide() {
        return false;
      },
    },
  },
  {
    code: "Numpad5",
    alias: SELECT_INPUT_SLOT_5,
    slotNumber: 5,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide() {
        return false;
      },
    },
  },
  {
    code: "Numpad6",
    alias: SELECT_INPUT_SLOT_6,
    slotNumber: 6,
    check: {
      active({ pageMode }) {
        return pageMode === "capture";
      },
      hide() {
        return false;
      },
    },
  },
];

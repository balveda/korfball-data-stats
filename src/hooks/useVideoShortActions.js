import { useReducer } from "react";

import {
  ADD_INITIAL_ACTIONS_TO_VIDEO_SHORT,
  TOGGLE_ACTION_IN,
  TOGGLE_ACTION_OUT,
  TOGGLE_MATCH_IN,
  TOGGLE_MATCH_OUT,
  TOGGLE_COMPETITION_IN,
  TOGGLE_COMPETITION_OUT,
  SHOW_ACTION_SETTINGS,
  HIDE_ACTION_SETTINGS,
  SET_ACTION_OFFSET_AFTER,
  SET_ACTION_OFFSET_BEFORE,
  SET_ACTION_CAPTION,
  REMOVE_ACTION_FROM_VIDEO_SHORT,
  SET_VIDEO_SHORT_CURRENT_ACTION,
} from "./allActionsTypes";

export default function useVideoShortActions(initialState) {
  const [allActions, dispatchAllActions] = useReducer(reducer, initialState);
  function reducer(allActions, action) {
    console.info("actions reducer", action.type, action.payload);
    switch (action.type) {
      case SET_VIDEO_SHORT_CURRENT_ACTION:
        return [
          ...allActions.map((a) => {
            a.currentAction = a.actionId === action.payload.newCurrentActionId;
            return a;
          }),
        ];
      case REMOVE_ACTION_FROM_VIDEO_SHORT:
        return [
          ...allActions.filter(
            (a) => a.actionId !== action.payload.removeActionId
          ),
        ];
      case SET_ACTION_CAPTION:
        return [
          ...allActions.map((a) => {
            if (a.actionId === action.payload.actionId) {
              a.caption = action.payload.value;
            }
            return a;
          }),
        ];
      case ADD_INITIAL_ACTIONS_TO_VIDEO_SHORT:
        return allActions.length
          ? allActions
          : [
              ...action.payload.value.map((a) => {
                if (!a.caption && action.payload.player) {
                  switch (a.actionType) {
                    case "shot":
                      if (a.goal) {
                        a.caption = `Goal by ${action.payload.player.playerName}`;
                      } else {
                        a.caption = `Shot by ${action.payload.player.playerName}`;
                      }
                      break;
                    default:
                      a.caption = "caption";
                  }
                }
                a.show = true;
                a.showActionSettings = false;
                a.offsetBefore = 3;
                a.offsetAfter = 3;
                return a;
              }),
            ];
      case TOGGLE_ACTION_IN:
        return [
          ...allActions.map((a) => {
            if (a.actionId === action.payload.actionId) {
              a.show = true;
            }
            return a;
          }),
        ];
      case TOGGLE_ACTION_OUT:
        return [
          ...allActions.map((a) => {
            if (a.actionId === action.payload.actionId) {
              a.show = false;
            }
            return a;
          }),
        ];
      case TOGGLE_MATCH_IN:
        return [
          ...allActions.map((a) => {
            if (a.matchId === action.payload.matchId) {
              a.show = true;
            }
            return a;
          }),
        ];
      case TOGGLE_MATCH_OUT:
        return [
          ...allActions.map((a) => {
            if (a.matchId === action.payload.matchId) {
              a.show = false;
            }
            return a;
          }),
        ];
      case TOGGLE_COMPETITION_IN:
        return [
          ...allActions.map((a) => {
            if (action.payload.competitionMatchIds.includes(a.matchId)) {
              a.show = true;
            }
            return a;
          }),
        ];
      case TOGGLE_COMPETITION_OUT:
        return [
          ...allActions.map((a) => {
            if (action.payload.competitionMatchIds.includes(a.matchId)) {
              a.show = false;
            }
            return a;
          }),
        ];
      case SHOW_ACTION_SETTINGS:
        return [
          ...allActions.map((a) => {
            if (a.actionId === action.payload.actionId) {
              a.showActionSettings = true;
            }
            return a;
          }),
        ];
      case HIDE_ACTION_SETTINGS:
        return [
          ...allActions.map((a) => {
            if (a.actionId === action.payload.actionId) {
              a.showActionSettings = false;
            }
            return a;
          }),
        ];
      case SET_ACTION_OFFSET_AFTER:
        return [
          ...allActions.map((a) => {
            if (a.actionId === action.payload.actionId) {
              a.offsetAfter = action.payload.value;
            }
            return a;
          }),
        ];
      case SET_ACTION_OFFSET_BEFORE:
        return [
          ...allActions.map((a) => {
            if (a.actionId === action.payload.actionId) {
              a.offsetBefore = action.payload.value;
            }
            return a;
          }),
        ];
      default:
        console.warn("UNKNOWN VIDEO SHORT ACTIONS REDUCER TYPE", action.type);
        return [...allActions];
    }
  }

  return [allActions, dispatchAllActions];
}

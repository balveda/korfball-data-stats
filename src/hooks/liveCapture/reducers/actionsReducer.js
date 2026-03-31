import {
  SET_ACTIONS,
  SAVE_NEW_ACTION,
  DELETE_LAST_ACTION,
  SAVE_EDIT_ACTION,
} from "./actionsReducerTypes";

export default function actionsReducer(allActions, action) {
  switch (action.type) {
    case SET_ACTIONS:
      return [...action.payload.value];
    case SAVE_NEW_ACTION:
      if (
        !allActions.find(
          (s) => s.actionId === action.payload.newAction.actionId
        )
      ) {
        return [...allActions, { ...action.payload.newAction }];
      } else {
        return [...allActions];
      }
    case SAVE_EDIT_ACTION:
      if (
        allActions.find((a) => a.actionId === action.payload.newAction.actionId)
      ) {
        return [
          ...allActions.map((a) =>
            a.actionId === action.payload.newAction.actionId
              ? action.payload.newAction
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
      if (
        allActions.find((a) => a.actionId === action.payload.deleteActionId)
      ) {
        return [
          ...allActions.filter(
            (a) => a.actionId !== action.payload.deleteActionId
          ),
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

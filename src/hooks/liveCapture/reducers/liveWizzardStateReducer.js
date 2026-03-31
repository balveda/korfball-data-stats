import {
  SET_BASE_WIZZARD_STATE,
  RESET_WIZZARD,
  CANCEL_CURRENT_INPUT,
  GO_BACK_ON_CURRENT_INPUT,
  FORCE_ACTION_TYPE,
  PROCESS_PENDING_SUB,
  ADD_NEW_ACTION_TO_WIZZARD,
} from "../useLiveWizzardStateTypes";

export default function liveWizzardStateReducer(wizzardState, action) {
  switch (action.type) {
    case SET_BASE_WIZZARD_STATE: {
      return [...action.payload.wizzardState];
    }
    case ADD_NEW_ACTION_TO_WIZZARD: {
      return [...wizzardState, action.payload.newAction];
    }
    case FORCE_ACTION_TYPE: {
      return [...wizzardState];
    }
    case CANCEL_CURRENT_INPUT: {
      return [];
    }
    case GO_BACK_ON_CURRENT_INPUT: {
      const currentInputIndex = wizzardState.length
        ? wizzardState[wizzardState.length - 1].currentInputIndex
        : null;
      if (
        currentInputIndex &&
        action.payload.currentInputIndex === currentInputIndex
      ) {
        if (wizzardState.length > 1) {
          wizzardState.pop();
          const newWizzardState = [...wizzardState];
          // const newAction = newWizzardState[newWizzardState.length - 1];
          // const nextDataInput = wizzardDataInputs.find((d) => {
          //   return (
          //     d.inputIndex > newAction.currentInputIndex &&
          //     (!d.check ||
          //       d.check.showInput({
          //         action: newAction,
          //         match: wizzardStateMatch,
          //         actions: wizzardStateActions,
          //       }))
          //   );
          // });
          // if (nextDataInput) {
          //   newAction.currentInputIndex = nextDataInput.inputIndex;
          // }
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
    }
    case RESET_WIZZARD: {
      return [];
    }
    case PROCESS_PENDING_SUB: {
      return [...wizzardState, { ...action.payload.value, saveAction: true }];
    }
    default: {
      console.warn("UNKNOWN WIZZARD REDUCER TYPE", action.type);
      return [...wizzardState];
    }
  }
}

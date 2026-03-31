import { useReducer, useEffect } from "react";

import { useLocalStorageState } from "./useLocalStorage";

import { SET_INPUTS_COLOURS } from "./matchCaptureLocalDataTypes";

export function useMatchCaptureLocalData({
  localKey,
  initialState = {
    inputsBackgroundColour: "blue",
    inputsTextColour: "white",
  },
}) {
  const [localStorageData, setLocalStorageData] = useLocalStorageState(
    localKey,
    initialState
  );
  const [localData, dispatchLocalData] = useReducer(
    reducer,
    localStorageData ? localStorageData : { ...initialState }
  );
  function reducer(localData, action) {
    switch (action.type) {
      case SET_INPUTS_COLOURS: {
        return {
          ...localData,
          inputsBackgroundColour: action.payload.inputsBackgroundColour,
          inputsTextColour: action.payload.inputsTextColour,
        };
      }
      default:
        console.warn("UNKNOWN COMMENTARY REDUCER TYPE", action.type);
        return localData;
    }
  }

  useEffect(() => {
    setLocalStorageData(localData);
  }, [localData, setLocalStorageData]);

  return [localData, dispatchLocalData];
}

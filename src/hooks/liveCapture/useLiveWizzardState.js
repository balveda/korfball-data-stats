import { useReducer, useState } from "react";

import { getLiveWizzardInputs } from "../../utils/liveWizzardFunctions";
import { liveWizzardInputs } from "../../data/liveWizzardInputs";

import liveWizzardStateReducer from "./reducers/liveWizzardStateReducer";

export default function useLiveWizzardState() {
  const [wizzardState, dispatchWizzardState] = useReducer(
    liveWizzardStateReducer,
    []
  );
  const [wizzardStateMatch, setWizzardStateMatch] = useState(null);
  const [wizzardStateActions, setWizzardStateActions] = useState(null);

  const newWizzardAction = wizzardState.length
    ? wizzardState[wizzardState.length - 1]
    : null;

  const currentInputIndex = newWizzardAction
    ? newWizzardAction.currentInputIndex
    : 0;

  const wizzardCommands =
    wizzardStateMatch && wizzardStateActions
      ? getLiveWizzardInputs({
          currentInputIndex,
          newWizzardAction,
          allWizzardCommands: liveWizzardInputs,
          match: wizzardStateMatch,
          actions: wizzardStateActions,
        })
      : [];

  if (
    newWizzardAction &&
    wizzardStateMatch?.configObjects.matchConfig.actionOverides
  ) {
    const actionOverides =
      wizzardStateMatch.configObjects.matchConfig.actionOverides;
    newWizzardAction.attackDivision = `${actionOverides.attackTeam}${
      newWizzardAction.phase === 0 ? "A" : "D"
    }`;
    Object.assign(newWizzardAction, actionOverides);
  }

  return {
    wizzardState,
    dispatchWizzardState,
    newWizzardAction,
    currentInputIndex,
    wizzardCommands,
    allWizzardCommands: liveWizzardInputs,
    setWizzardStateMatch,
    setWizzardStateActions,
  };
}

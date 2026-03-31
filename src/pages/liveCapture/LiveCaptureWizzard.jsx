import React, { useEffect } from "react";
import styled from "styled-components";

import LiveCaptureInputs from "./LiveCaptureInputs";
import LiveCaptureStatus from "./LiveCaptureStatus";

import WizzardCommandsSection from "../../components/wizzard/WizzardCommandsSection";
import PanelRow from "../../components/common/PanelRow";

import {
  createBaseAction,
  getLiveActionTimingObject,
  getDispatchDataFromWizzardCommand,
  getDispatchDataFromOption,
  getNewActionFromWizzardCommand,
} from "../../utils/liveWizzardFunctions";

import { getScores } from "../../utils/liveWizzardHelperFunctions";

import { SAVE_NEW_ACTION } from "../../hooks/liveCapture/reducers/actionsReducerTypes";
import {
  RESET_WIZZARD,
  SET_BASE_WIZZARD_STATE,
} from "../../hooks/liveCapture/useLiveWizzardStateTypes";
import { UPDATE_MATCH_WITH_KEY_VALUE } from "../../hooks/liveCapture/useLiveCaptureLocalDataTypes";
import {
  CANCEL_CURRENT_INPUT,
  GO_BACK_ON_CURRENT_INPUT,
} from "hooks/wizzardTypes";

const LiveCaptureWizzard = ({
  match,
  teams,
  players,
  allActions,
  currentActionIndex,
  verticalLayout,
  dispatchLocalData,
  dispatchWizzardState,
  competition,
  matchTimeSeconds,
  setClockActions,
  showTeamColours,
  showConfig,
  setShowConfig,
  wizzardState,
  currentInputIndex,
  lastAction,
  wizzardCommands,
  allWizzardCommands,
  newWizzardAction,
}) => {
  const lastActionIndex = lastAction ? lastAction.actionIndex : 0;

  // USEEFFECT - SET_BASE_WIZZARD_STATE
  useEffect(() => {
    if (allActions && wizzardState && !wizzardState.length) {
      dispatchWizzardState({
        type: SET_BASE_WIZZARD_STATE,
        payload: {
          wizzardState: [
            createBaseAction({
              match,
              actions: allActions,
              competition,
            }),
          ],
        },
      });
    }
  }, [allActions, match, wizzardState, dispatchWizzardState, competition]);

  // USEEFFECT -  UPDATE MATCH WITH START TEAM && SAVE_NEW_ACTION
  useEffect(() => {
    newWizzardAction;
    if (wizzardState.length > 0) {
      if (
        newWizzardAction &&
        lastAction &&
        lastAction.actionIndex !== newWizzardAction.actionIndex - 1
      ) {
        dispatchWizzardState({
          type: RESET_WIZZARD,
        });
      }
      if (newWizzardAction && newWizzardAction.saveAction) {
        const actionTimingObject = getLiveActionTimingObject({
          newAction: newWizzardAction,
          actions: allActions,
        });
        const scores = getScores({
          actions: [...allActions, newWizzardAction],
        });

        if (!match.startTeamId && newWizzardAction.startTeamId) {
          dispatchLocalData({
            type: UPDATE_MATCH_WITH_KEY_VALUE,
            payload: {
              key: "startTeamId",
              value: newWizzardAction.startTeamId,
              matchId: match.matchId,
            },
          });
          newWizzardAction.attackTeamId = newWizzardAction.startTeamId;
          newWizzardAction.possessionTeamId = newWizzardAction.startTeamId;
        }

        const saveAction = {
          ...newWizzardAction,
          ...actionTimingObject,
          ...scores,
          actionNotComplete: false,
        };

        if (match.configObjects.matchConfig.actionOverides) {
          const actionOverides = match.configObjects.matchConfig.actionOverides;
          actionOverides.attackDivision = `${actionOverides.attackTeam}${
            saveAction.phase === 0 ? "A" : "D"
          }`;
          if (saveAction.goal) {
            actionOverides.clockStatus = "clockRunning";
          }

          // Object.assign(saveAction, actionOverides);
        }

        dispatchLocalData({
          type: SAVE_NEW_ACTION,
          payload: {
            matchId: match.matchId,
            newAction: saveAction,
          },
        });
      }
    }
  }, [
    allActions,
    dispatchLocalData,
    dispatchWizzardState,
    lastAction,
    match.configObjects.matchConfig.actionOverides,
    match.matchId,
    match.startTeamId,
    newWizzardAction,
    wizzardState.length,
  ]);

  // PROCESS WIZZARD COMMAND AND DATA INPUT COMMAND
  const handleSlotClick = ({ option }) => {
    let dispatchData;
    if (option.actionType) {
      const newAction = getNewActionFromWizzardCommand({
        wizzardCommand: option.actionType,
        wizzardState,
        allActions,
        teams,
        match,
        competition,
        allWizzardCommands,
      });
      dispatchData = getDispatchDataFromOption({
        option,
        wizzardState:
          wizzardState.length === 1
            ? [...wizzardState, newAction]
            : wizzardState,
        allActions,
        match,
        teams,
        players,
        competition,
        allWizzardCommands,
      });
    } else {
      dispatchData = getDispatchDataFromWizzardCommand({
        wizzardCommand: option.wizzardCommand,
        wizzardState,
        allActions,
        teams,
        match,
        competition,
        allWizzardCommands,
      });
    }
    if (dispatchData) {
      dispatchWizzardState(dispatchData);
      if (!dispatchData.payload.newAction.matchTimeSeconds) {
        newWizzardAction.matchTimeSeconds = 40 * 60 - matchTimeSeconds;
      }
      setClockActions((previousClockActions) =>
        previousClockActions
          ? [...previousClockActions, newWizzardAction]
          : null
      );
    }
  };
  // PROCESS CANCEL ON WIZZARD
  const handleCancelWizzardAction = () => {
    setClockActions(allActions);
    dispatchWizzardState({
      type: CANCEL_CURRENT_INPUT,
      payload: { actionId: newWizzardAction.actionId },
    });
  };

  // PROCESS BACK ON WIZZARD
  const handleBackWizzardAction = () => {
    dispatchWizzardState({
      type: GO_BACK_ON_CURRENT_INPUT,
      payload: { currentInputIndex: newWizzardAction.currentInputIndex },
    });
  };

  const showInputs = currentActionIndex === lastActionIndex;

  const showCommandsRow = currentInputIndex > 0;

  return (
    <Container>
      <LiveCaptureStatus
        match={match}
        teams={teams}
        allActions={allActions}
        dispatchWizzardState={dispatchWizzardState}
        newWizzardAction={newWizzardAction}
        showConfig={showConfig}
        setShowConfig={setShowConfig}
        currentInputIndex={currentInputIndex}
        players={players}
      />

      <InputRow verticalLayout={verticalLayout}>
        {showInputs && (
          <LiveCaptureInputs
            wizzardCommands={wizzardCommands}
            allWizzardCommands={allWizzardCommands}
            newWizzardAction={newWizzardAction}
            teams={teams}
            wizzardState={wizzardState}
            handleSlotClick={handleSlotClick}
            verticalLayout={verticalLayout}
            allActions={allActions}
            match={match}
            players={players}
            competition={competition}
            matchTimeSeconds={matchTimeSeconds}
            showTeamColours={showTeamColours}
          />
        )}
      </InputRow>
      {showCommandsRow && (
        <WizzardCommandsSection
          handleCancelWizzardAction={handleCancelWizzardAction}
          handleBackWizzardAction={handleBackWizzardAction}
          currentInputIndex={currentInputIndex}
        />
      )}
    </Container>
  );
};

export default LiveCaptureWizzard;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  background: ${(props) => props.theme.colours.blackOpacity40};
  width: 100%;
  font-size: 12px;
  color: ${(props) => props.theme.colours.mainMatchColour};
  flex-grow: 1;
`;

const InputRow = styled(PanelRow)`
  height: 100%;
  flex-direction: ${(props) => (props.verticalLayout ? "column" : "row")};
`;

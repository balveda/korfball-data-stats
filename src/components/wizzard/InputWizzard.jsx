import React, { useState, useEffect, useRef } from "react";
import styled from "styled-components";
import Draggable from "react-draggable";

import WizzardStatus from "./WizzardStatus";
import WizzardCommandInputs from "./WizzardCommandInputs";
import WizzardDataInputs from "./WizzardDataInputs";

import { wizzardCommands } from "../../data/wizzardCommands";
import { wizzardDataInputs } from "../../data/wizzardDataInputs";

import { getDataInputOptions } from "../../utils/wizzardFunctions";

import {
  RESUME_SPEED_AFTER_INPUT,
  SLOW_DOWN_FOR_INPUT,
} from "../../hooks/videoStateTypes";

import ActionDetailsRow from "./../common/ActionDetailsRow";
import {
  INPUT_SLOT_1,
  INPUT_SLOT_2,
  INPUT_SLOT_3,
  INPUT_SLOT_4,
  INPUT_SLOT_5,
  INPUT_SLOT_6,
} from "../../hooks/wizzardTypes";
import PanelRow from "components/common/PanelRow";
import CustomIcon from "components/common/CustomIcon";

const slotIdArray = [
  INPUT_SLOT_1,
  INPUT_SLOT_2,
  INPUT_SLOT_3,
  INPUT_SLOT_4,
  INPUT_SLOT_5,
  INPUT_SLOT_6,
];

const InputWizzard = ({
  match,
  teams,
  players,
  allActions,
  videoState,
  dispatchVideoState,
  wizzardState,
  dispatchWizzardState,
  currentActionIndex,
  pendingSubs,
  handleSeekTo,
  hideWizzard,
  localData,
  competition,
  setPendingSubs,
}) => {
  const [inputActionId, setInputActionId] = useState();
  const containerRef = useRef(null);
  const newAction = wizzardState.length
    ? wizzardState[wizzardState.length - 1]
    : null;
  const lastAction = allActions.length
    ? allActions[allActions.length - 1]
    : null;

  const lastActionIndex = lastAction ? lastAction.actionIndex : null;
  const newActionId = newAction ? newAction.actionId : null;
  useEffect(() => {
    if (
      !inputActionId &&
      wizzardState.length === 2 &&
      newAction &&
      !newAction.saveAction
    ) {
      dispatchVideoState({ type: SLOW_DOWN_FOR_INPUT });
      setInputActionId(wizzardState[0].actionId);
    }
    if (
      wizzardState.length === 1 &&
      inputActionId &&
      inputActionId !== newActionId
    ) {
      dispatchVideoState({ type: RESUME_SPEED_AFTER_INPUT });
      setInputActionId(null);
    }
  }, [
    inputActionId,
    dispatchVideoState,
    wizzardState,
    setInputActionId,
    newActionId,
    newAction,
  ]);

  const currentInputIndex = newAction ? newAction.currentInputIndex : 0;
  const actionType = newAction ? newAction.actionType : null;
  const dataInput =
    actionType && currentInputIndex
      ? wizzardDataInputs.find(
          (d) =>
            d.actionType === actionType && d.inputIndex === currentInputIndex
        )
      : null;

  const dataInputOptions =
    dataInput && newAction
      ? getDataInputOptions({
          dataInput,
          basePlayers: players,
          teams,
          allActions,
          action: newAction,
          match,
          localData,
          competition,
        })
      : [];
  const wizzardOptions =
    newAction && !newAction.saveAction && !actionType && wizzardState.length > 0
      ? wizzardCommands
          .filter((command) => {
            const show = command.check
              ? command.check.showInput({
                  action: newAction,
                  actions: allActions,
                  match,
                })
              : true;
            return show;
          })
          .filter((c) => !c.hideInWizzard)
          .map((command, index) => {
            command.slotNumber =
              newAction.attackTeamId === newAction.possessionTeamId
                ? index + 1
                : newAction.clockStatus === "clockRunning"
                ? index + 2
                : index + 1;
            return command;
          })
      : [];
  return (
    <Draggable
      nodeRef={containerRef}
      handle=".wizzard-handle"
      bounds="parent"
      defaultPosition={{ x: 0, y: 0 }}
      position={null}
      grid={[5, 5]}
      scale={1}
    >
      <Container ref={containerRef} hideWizzard={hideWizzard}>
        <WizzardStatus
          match={match}
          teams={teams}
          newAction={newAction}
          dataInput={dataInput}
          currentInputIndex={currentInputIndex}
          wizzardState={wizzardState}
          dispatchWizzardState={dispatchWizzardState}
          allActions={allActions}
          videoState={videoState}
          pendingSubs={pendingSubs}
          handleSeekTo={handleSeekTo}
          competition={competition}
          setPendingSubs={setPendingSubs}
        />
        {currentActionIndex === lastActionIndex && (
          <InputRow>
            <WizzardCommandInputs
              match={match}
              allActions={allActions}
              wizzardOptions={wizzardOptions}
              teams={teams}
              dispatchWizzardState={dispatchWizzardState}
              newAction={newAction}
              videoState={videoState}
              slotIdArray={slotIdArray}
              localData={localData}
              competition={competition}
            />
            <WizzardDataInputs
              match={match}
              dataInput={dataInput}
              dataInputOptions={dataInputOptions}
              teams={teams}
              dispatchWizzardState={dispatchWizzardState}
              videoState={videoState}
              newAction={newAction}
              slotIdArray={slotIdArray}
              allActions={allActions}
              localData={localData}
              competition={competition}
            />
          </InputRow>
        )}
        {newAction && (
          <PanelRow>
            <RequestSection>
              {dataInput?.iconType && (
                <CustomIcon
                  iconType={dataInput.iconType}
                  size={22}
                  fill="#fff"
                  stroke="#000"
                />
              )}
              {dataInput && <RequestText>{dataInput.requestText}</RequestText>}
              <ActionDetailsRow
                teams={teams}
                players={players}
                action={newAction}
                videoState={videoState}
                match={match}
                actions={allActions}
              />
            </RequestSection>
          </PanelRow>
        )}
      </Container>
    </Draggable>
  );
};

export default InputWizzard;

const Container = styled.div`
  position: absolute;
  top: 0;
  right: 53px;
  display: flex;
  flex-direction: column;
  ${"" /* background: ${(props) => props.theme.colours.blackOpacity40}; */}
  width: ${(props) => props.theme.wizzard.containerWidth}px;
  font-size: 12px;
  color: ${(props) => props.theme.colours.mainMatchColour};
  z-index: ${(props) => (props.hideWizzard ? -1 : 20100)};
`;

const InputRow = styled.div`
  display: flex;
  width: 100%;
  height: ${(props) => props.theme.wizzard.inputWindowHeight}px;
  background-color: ${(props) => props.theme.colours.blackOpacity80};
`;

const RequestSection = styled.div`
  display: flex;
  align-items: center;
`;
const RequestText = styled.div`
  display: flex;
  white-space: nowrap;
  font-size: 22px;
`;

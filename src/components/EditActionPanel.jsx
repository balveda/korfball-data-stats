import React from "react";
import styled from "styled-components";
import { useUiState, useDispatchUiState } from "../context/UiContext";

import { Cancel as CancelIcon } from "@styled-icons/material/Cancel";
import { KeyboardArrowLeft as BackIcon } from "@styled-icons/material/KeyboardArrowLeft";
import { KeyboardArrowRight as ForwardIcon } from "@styled-icons/material/KeyboardArrowRight";
import { Save as SaveIcon } from "@styled-icons/material/Save";
import { DeleteForever as DeleteIcon } from "@styled-icons/material/DeleteForever";

import IconWrapper from "./common/IconWrapper";
import PanelRow from "./common/PanelRow";
import EditActionTable from "./EditActionTable";

import { saveAction } from "../api/apiFunctions";
import { DELETE_LAST_ACTION, SAVE_EDIT_ACTION } from "../hooks/allActionsTypes";

import useEditAction from "../hooks/useEditAction";

import { MOVE_ACTION_TO_NOW } from "../hooks/editActionTypes";

import { wizzardDataInputs } from "../data/wizzardDataInputs";

import { parseTimeDifference } from "../utils/formatText";

import { getDataInputOptions } from "../utils/wizzardFunctions";
import { TOGGLE_SHOW_EDIT_ACTION_PANEL } from "./../context/uiStateTypes";
import ActionDetailsRow from "./common/ActionDetailsRow";

const EditActionPanel = ({
  match,
  teams,
  dispatchTeams,
  players,
  dispatchPlayers,
  currentActionIndex,
  allActions,
  dispatchAllActions,
  videoState,
  handleSeekTo,
  competition,
}) => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const actions = allActions.filter((a) => a.actionIndex <= currentActionIndex);
  const { editActionPanelActionId } = uiState;
  const actionToEdit = allActions.find(
    (p) => p.actionId === editActionPanelActionId
  );
  const { editActionState, dispatchEditActionState } = useEditAction({
    allActions,
    teams,
    basePlayers: players,
    competition,
    actionToEdit,
  });

  const displayDataInputs = wizzardDataInputs
    .filter((dataInput) => dataInput.actionType === actionToEdit.actionType)
    .filter((dataInput) => {
      return actionToEdit[dataInput.valueField];
    })
    .map((dataInput) => {
      if (editActionState) {
        dataInput.editOptions = getDataInputOptions({
          action: editActionState,
          dataInput,
          teams,
          basePlayers: players,
          allActions,
          competition,
          match,
          defaultColours: {
            colour: uiState.inputsBackgroundColour,
            textColour: uiState.inputsTextColour,
          },
        }).filter((d) => !d.inputDisabled);
        if (dataInput.optional && dataInput.inputType === "player") {
          dataInput.editOptions.push({
            playerName: "none",
            playerId: "none",
            shirtNumber: "",
            option: "none",
          });
        }
      }
      return dataInput;
    });

  const videoTime = videoState.videoRef
    ? videoState.videoRef.getCurrentTime()
    : null;
  const showBackIcon = videoTime < actionToEdit.createdAt;
  const timeDifferenceText = editActionState
    ? parseTimeDifference(videoTime, editActionState.createdAt)
    : null;
  const actionIndexAtVideoTime = allActions.reduce((acc, val) => {
    return val.createdAt <= videoTime ? val.actionIndex : acc;
  }, 0);
  const canMoveActionToNow =
    actionToEdit.actionIndex === actionIndexAtVideoTime;

  const numberOfEditableInputs = displayDataInputs.reduce(
    (acc, val) => (val.editable ? acc + 1 : acc),
    0
  );

  const handleSaveAction = () => {
    dispatchAllActions({
      type: SAVE_EDIT_ACTION,
      payload: { value: { ...editActionState } },
    });
    saveAction({
      action: { ...editActionState },
    });
    dispatchUiState({
      type: TOGGLE_SHOW_EDIT_ACTION_PANEL,
      payload: { editActionId: null },
    });
  };

  const handleDeleteAction = (seek = false) => {
    dispatchAllActions({
      type: DELETE_LAST_ACTION,
      payload: { value: actionToEdit.actionId },
    });
    dispatchUiState({
      type: TOGGLE_SHOW_EDIT_ACTION_PANEL,
      payload: { editActionId: null },
    });
    if (seek) {
      handleSeekTo({
        seekToTime: actionToEdit.createdAt,
        seekNotification: {
          seekFromTime: videoState.playedSeconds,
          seekToTime: actionToEdit.createdAt,
          seekRealTime: Date.now(),
          seekType: "action",
          seekLabel: "",
        },
      });
    }
  };

  const handleCancelAndClose = () => {
    dispatchUiState({
      type: TOGGLE_SHOW_EDIT_ACTION_PANEL,
      payload: { editActionId: null },
    });
  };

  return (
    <Container>
      <ActionDetailsRow
        teams={teams}
        players={players}
        action={actionToEdit}
        videoState={videoState}
        handleSeekTo={handleSeekTo}
        match={match}
        actions={actions}
        accent={false}
      />
      <EditActionTable
        action={actionToEdit}
        match={match}
        uiState={uiState}
        dispatchUiState={dispatchUiState}
        teams={teams}
        dispatchTeams={dispatchTeams}
        players={players}
        dispatchPlayers={dispatchPlayers}
        actions={actions}
        allActions={allActions}
        dispatchAllActions={dispatchAllActions}
        editActionState={editActionState}
        dispatchEditActionState={dispatchEditActionState}
        competition={competition}
        displayDataInputs={displayDataInputs}
        handleSeekTo={handleSeekTo}
        videoState={videoState}
      />
      {canMoveActionToNow && videoTime && (
        <PanelRow>
          <MetaButton
            active
            onClick={() => {
              dispatchEditActionState({
                type: MOVE_ACTION_TO_NOW,
                payload: {
                  value: videoTime,
                },
              });
            }}
          >
            {showBackIcon && (
              <IconWrapper size={22} clickable>
                <BackIcon />
              </IconWrapper>
            )}
            <ButtonText>{`Move action to now: ${timeDifferenceText}`}</ButtonText>
            {!showBackIcon && (
              <IconWrapper size={22} clickable active>
                <ForwardIcon />
              </IconWrapper>
            )}
          </MetaButton>
        </PanelRow>
      )}
      <ButtonsRow>
        <MetaButton
          onClick={() => handleDeleteAction(false)}
          active
          tabIndex={numberOfEditableInputs + 1}
        >
          <IconWrapper size={22} clickable>
            <DeleteIcon />
          </IconWrapper>
          <ButtonText>Delete</ButtonText>
        </MetaButton>
        <MetaButton
          onClick={() => handleDeleteAction(true)}
          active
          tabIndex={numberOfEditableInputs + 2}
        >
          <IconWrapper size={22} clickable>
            <DeleteIcon />
          </IconWrapper>
          <ButtonText>Delete and skip</ButtonText>
        </MetaButton>
        <MetaButton
          active
          onClick={handleCancelAndClose}
          tabIndex={numberOfEditableInputs + 3}
        >
          <IconWrapper size={22} clickable>
            <CancelIcon />
          </IconWrapper>
          <ButtonText>Cancel</ButtonText>
        </MetaButton>{" "}
        <MetaButton
          name="save"
          tabIndex={numberOfEditableInputs + 4}
          active={true}
          onClick={() => {
            handleSaveAction();
          }}
        >
          <IconWrapper size={22} clickable>
            <SaveIcon />
          </IconWrapper>
          <ButtonText>Save</ButtonText>
        </MetaButton>
      </ButtonsRow>
    </Container>
  );
};

export default EditActionPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 300px;
  width: 500px;
  padding-top: 5px;
  user-select: none;
`;

const ButtonsRow = styled(PanelRow)`
  justify-content: space-between;
`;

const MetaButton = styled.button`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    background: ${(props) =>
      props.colour || props.theme.colours.blackOpacity80};
    color: ${(props) => props.textColour || props.theme.colours.whiteOpacity80};
  }
  opacity: ${(props) => (props.active ? 1 : 0.5)};
  &:active {
    transform: translateY(2px);
  }
  color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60};
  background-color: ${(props) =>
    props.colour || props.theme.colours.blackOpacity60};
  cursor: pointer;
  margin-right: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

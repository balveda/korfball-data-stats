import React from "react";
import styled from "styled-components";
import { useUiState, useDispatchUiState } from "../../context/UiContext";

import { Save as SaveIcon } from "@styled-icons/material/Save";
import { Cancel as CancelIcon } from "@styled-icons/material/Cancel";
import { DeleteForever as DeleteIcon } from "@styled-icons/material/DeleteForever";

import IconWrapper from "../../components/common/IconWrapper";
import PanelRow from "../../components/common/PanelRow";
import LiveCaptureActionEditTable from "./LiveCaptureActionEditTable";

import {
  DELETE_LAST_ACTION,
  SAVE_EDIT_ACTION,
} from "../../hooks/allActionsTypes";

import useEditAction from "../../hooks/useEditAction";

import { wizzardDataInputs } from "../../data/wizzardDataInputs";

import { getDataInputOptions } from "../../utils/wizzardFunctions";

import LiveCaptureActionDetails from "./LiveCaptureActionDetails";

const LiveCaptureActionEdit = ({
  match,
  teams,
  dispatchTeams,
  players,
  currentActionIndex,
  allActions,
  dispatchLocalData,
  competition,
  editAction,
  setEditAction,
}) => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const actions = allActions.filter((a) => a.actionIndex <= currentActionIndex);
  const actionToEdit = editAction;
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

  const numberOfEditableInputs = displayDataInputs.reduce(
    (acc, val) => (val.editable ? acc + 1 : acc),
    0
  );

  const handleSaveAction = () => {
    dispatchLocalData({
      type: SAVE_EDIT_ACTION,
      payload: { matchId: match.matchId, newAction: { ...editActionState } },
    });
    setEditAction(null);
  };

  const handleDeleteAction = () => {
    dispatchLocalData({
      type: DELETE_LAST_ACTION,
      payload: { value: actionToEdit.actionId },
    });
    setEditAction(null);
  };

  const handleCancelAndClose = () => {
    setEditAction(null);
  };

  const showDeleteAction = allActions.length
    ? allActions[allActions.length - 1].actionId === editAction.actionId
    : false;

  return (
    <Container>
      <Header>
        <HeaderText>Edit action</HeaderText>
      </Header>
      <LiveCaptureActionDetails
        teams={teams}
        players={players}
        action={actionToEdit}
        match={match}
        actions={actions}
        accent={false}
      />
      <LiveCaptureActionEditTable
        action={actionToEdit}
        match={match}
        uiState={uiState}
        dispatchUiState={dispatchUiState}
        teams={teams}
        dispatchTeams={dispatchTeams}
        players={players}
        actions={actions}
        allActions={allActions}
        editActionState={editActionState}
        dispatchEditActionState={dispatchEditActionState}
        competition={competition}
        displayDataInputs={displayDataInputs}
      />
      <ButtonsRow>
        {showDeleteAction && (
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
        )}
        <MetaButton
          active
          onClick={handleCancelAndClose}
          tabIndex={numberOfEditableInputs + 3}
        >
          <IconWrapper size={22} clickable>
            <CancelIcon />
          </IconWrapper>
          <ButtonText>Cancel</ButtonText>
        </MetaButton>
        <MetaButton
          name="save"
          tabIndex={numberOfEditableInputs + 4}
          active={true}
          onClick={handleSaveAction}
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

export default LiveCaptureActionEdit;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 500px;
  padding-top: 5px;
  user-select: none;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
`;

const HeaderText = styled.div`
  display: flex;
`;

const ButtonsRow = styled(PanelRow)`
  justify-content: space-between;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid transparent;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  }
  opacity: ${(props) => (props.active ? 1 : 0.5)};
  &:active {
    transform: translateY(2px);
  }
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  margin-right: 5px;
  padding: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

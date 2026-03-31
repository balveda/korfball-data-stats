import React from "react";
import styled from "styled-components";

import PanelRow from "../common/PanelRow";
import {
  PlayerToken,
  TeamToken,
  HitKorfOutcomeToken,
  ShotPossessionToken,
  TextToken,
  CoachToken,
} from "../common/Tokens";

import {
  convertToMinutes,
  convertToSecondsWithSign,
} from "../../utils/formatText";

import { getOptionLabel } from "../../data/dataLabels";
import { PROCESS_DATA_CHANGE } from "../../hooks/editActionTypes";

const ActionTable = ({
  teams,
  players,
  action,
  activeInput,
  editActionState,
  dispatchEditActionState,
  displayDataInputs,
  videoState,
}) => {
  if (!action) return null;

  const allowEdit = ({ editActionState }) => {
    if (!editActionState) return false;
    return true;
  };

  return (
    <Container reverse={action.actionNotComplete}>
      {displayDataInputs.map((dataInput, index) => {
        const requestText =
          action.actionNotComplete && activeInput === dataInput.input
            ? dataInput.requestText
            : null;
        const statValue = editActionState
          ? editActionState[dataInput.valueField]
          : action[dataInput.valueField];
        return (
          <InnerContainer key={`${dataInput.input}`}>
            {requestText && <PanelRow>{requestText}</PanelRow>}
            {(statValue || dataInput.valueRequired) && (
              <PanelRow>
                <StatLabel>{dataInput.inputLabel}</StatLabel>
                <StatValue>
                  {!editActionState &&
                    statValue &&
                    dataInput.inputType === "player" &&
                    !["coach", "none"].includes(statValue) && (
                      <PlayerToken
                        player={players.find((p) => p.playerId === statValue)}
                        teams={teams}
                      />
                    )}
                  {!editActionState &&
                    statValue &&
                    dataInput.inputType === "player" &&
                    statValue === "coach" && (
                      <CoachToken
                        team={teams.find((t) => t.teamId === action.cardTeamId)}
                      />
                    )}

                  {editActionState && dataInput.inputType === "player" && (
                    <Select
                      autoFocus={index === 0}
                      tabIndex={index + 1}
                      value={
                        statValue &&
                        dataInput.editOptions.find(
                          (o) => o.playerId === statValue
                        )
                          ? statValue
                          : "DEFAULT"
                      }
                      onChange={(e) =>
                        dispatchEditActionState({
                          type: PROCESS_DATA_CHANGE,
                          payload: {
                            value: e.target.value,
                            input: dataInput.input,
                            dataInputs: displayDataInputs,
                          },
                        })
                      }
                    >
                      <option value="DEFAULT" disabled></option>
                      {dataInput.editOptions.map((option, index) => {
                        return (
                          <option key={index} value={option.playerId}>
                            {`${option.shirtNumber} ${option.playerName}`}
                          </option>
                        );
                      })}
                    </Select>
                  )}
                  {editActionState &&
                    dataInput.inputType === "team" &&
                    allowEdit({ editActionState, dataInput }) && (
                      <Select
                        tabIndex={index + 1}
                        value={statValue ? statValue : "DEFAULT"}
                        onChange={(e) =>
                          dispatchEditActionState({
                            type: PROCESS_DATA_CHANGE,
                            payload: {
                              value: e.target.value,
                              input: dataInput.input,
                              dataInputs: displayDataInputs,
                            },
                          })
                        }
                      >
                        <option value="DEFAULT" disabled></option>
                        {dataInput.editOptions.map((option, index) => {
                          return (
                            <option key={index} value={option.teamId}>
                              {option.teamName}
                            </option>
                          );
                        })}
                      </Select>
                    )}

                  {editActionState &&
                    dataInput.inputType === "string" &&
                    allowEdit({ editActionState, dataInput }) && (
                      <Select
                        tabIndex={index + 1}
                        value={statValue ? statValue : "DEFAULT"}
                        onChange={(e) =>
                          dispatchEditActionState({
                            type: PROCESS_DATA_CHANGE,
                            payload: {
                              value: e.target.value,
                              input: dataInput.input,
                              dataInputs: displayDataInputs,
                            },
                          })
                        }
                      >
                        <option value="DEFAULT" disabled></option>
                        {dataInput.editOptions.map((option, index) => {
                          return (
                            <option key={index} value={option.option}>
                              {getOptionLabel(option.optionString)}
                            </option>
                          );
                        })}
                      </Select>
                    )}
                  {!editActionState &&
                    statValue &&
                    dataInput.inputType === "team" && (
                      <TeamToken
                        team={teams.find((t) => t.teamId === statValue)}
                      />
                    )}
                  {!editActionState &&
                    statValue &&
                    action.actionType === "shot" &&
                    dataInput.input === "shotOutcome" && (
                      <HitKorfOutcomeToken action={action} />
                    )}
                  {!editActionState &&
                    statValue &&
                    dataInput.input === "shotPossession" && (
                      <ShotPossessionToken action={action} teams={teams} />
                    )}
                  {!editActionState &&
                    statValue &&
                    dataInput.valueType === "substitution" && (
                      <div>
                        <PlayerToken
                          player={players.find(
                            (p) => p.playerId === action.playerInId
                          )}
                          teams={teams}
                        />
                        <PlayerToken
                          player={players.find(
                            (p) => p.playerId === action.playerOutId
                          )}
                          teams={teams}
                        />
                      </div>
                    )}
                  {!editActionState &&
                    statValue &&
                    dataInput.inputType === "string" &&
                    dataInput.input !== "shotPossession" &&
                    dataInput.input !== "shotOutcome" && (
                      <TextToken text={statValue} />
                    )}
                </StatValue>
              </PanelRow>
            )}
          </InnerContainer>
        );
      })}
      {!action.actionNotComplete && (
        <>
          <PanelRow>
            <StatLabel>scoreline</StatLabel>
            <StatValue>{`${action.homeScore} - ${action.awayScore}`}</StatValue>
          </PanelRow>
        </>
      )}
      {!action.actionNotComplete && (
        <>
          <PanelRow>
            <StatLabel>period</StatLabel>
            <StatValue>{action.matchPeriod}</StatValue>
          </PanelRow>
          <PanelRow>
            <StatLabel>match time in period</StatLabel>
            <StatValue>{convertToMinutes(action.matchTimeInPeriod)}</StatValue>
          </PanelRow>
          <PanelRow>
            <StatLabel>video time</StatLabel>
            <StatValue>{`${convertToSecondsWithSign(
              action.createdAt - videoState.playedSeconds
            )} ${convertToMinutes(action.createdAt)}`}</StatValue>
          </PanelRow>
        </>
      )}
    </Container>
  );
};

export default ActionTable;

const Container = styled.div`
  display: flex;
  flex-direction: ${(props) => (props.reverse ? "column-reverse" : "column")};
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
`;
const StatLabel = styled.div`
  display: flex;
`;

const StatValue = styled.div`
  display: flex;
  margin-left: auto;
`;

const Select = styled.select`
  width: 100%;
  background-color: ${(props) => props.theme.colours.modalContainerBackground};
  color: ${(props) => props.theme.colours.gray};
  margin-right: 5px;
  text-align: right;
  text-align-last: right;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  cursor: pointer;
  color: ${(props) => props.theme.colours.lightgray};
  padding: 4px;
  option {
    text-align: right;
    background-color: ${(props) =>
      props.theme.colours.modalContainerBackground};
    color: ${(props) => props.theme.colours.lightgray};
    margin-right: 5px;
    display: flex;
    white-space: pre;
    min-height: 20px;
    padding: 0px 2px 1px;
  }
`;

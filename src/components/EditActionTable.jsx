import React from "react";
import styled from "styled-components";

import PanelRow from "./common/PanelRow";
import {
  PlayerToken,
  TeamToken,
  HitKorfOutcomeToken,
  ShotPossessionToken,
  TextToken,
  CoachToken,
} from "./common/Tokens";
import {
  convertToMinutes,
  convertToSecondsWithSign,
} from "../utils/formatText";
import { getOptionLabel } from "../data/dataLabels";

import { PROCESS_DATA_CHANGE } from "../hooks/editActionTypes";

const EditActionTable = ({
  teams,
  players,
  action,
  editActionState,
  dispatchEditActionState,
  displayDataInputs,
  videoState,
}) => {
  return (
    <Container>
      {displayDataInputs.map((dataInput, index) => {
        const statValue = editActionState
          ? editActionState[dataInput.valueField]
          : action[dataInput.valueField];
        if (!statValue) return null;
        return (
          <PanelRow key={`${dataInput.input}`}>
            <StatLabel>{dataInput.inputLabel}</StatLabel>
            <StatValue>
              {!dataInput.editable &&
                statValue &&
                dataInput.inputType === "player" &&
                !["coach", "none"].includes(statValue) && (
                  <PlayerToken
                    player={players.find((p) => p.playerId === statValue)}
                    teams={teams}
                  />
                )}
              {!dataInput.editable &&
                statValue &&
                dataInput.inputType === "player" &&
                statValue === "coach" && (
                  <CoachToken
                    team={teams.find((t) => t.teamId === action.cardTeamId)}
                  />
                )}

              {dataInput.editable &&
                editActionState &&
                dataInput.inputType === "player" && (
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
                dataInput.editable && (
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
                dataInput.editable && (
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
              {!dataInput.editable &&
                statValue &&
                dataInput.inputType === "team" && (
                  <TeamToken team={teams.find((t) => t.teamId === statValue)} />
                )}
              {!dataInput.editable &&
                statValue &&
                action.actionType === "shot" &&
                dataInput.input === "shotOutcome" && (
                  <HitKorfOutcomeToken action={action} />
                )}
              {!dataInput.editable &&
                statValue &&
                dataInput.input === "shotPossession" && (
                  <ShotPossessionToken action={action} teams={teams} />
                )}
              {!dataInput.editable &&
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
              {!dataInput.editable &&
                statValue &&
                dataInput.inputType === "string" &&
                dataInput.input !== "shotPossession" &&
                dataInput.input !== "shotOutcome" && (
                  <TextToken text={statValue} />
                )}
            </StatValue>
          </PanelRow>
        );
      })}
      <PanelRow>
        <StatLabel>scoreline</StatLabel>
        <StatValue>{`${action.homeScore} - ${action.awayScore}`}</StatValue>
      </PanelRow>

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
    </Container>
  );
};

export default EditActionTable;

const Container = styled.div`
  display: flex;
  flex-direction: ${(props) => (props.reverse ? "column-reverse" : "column")};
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

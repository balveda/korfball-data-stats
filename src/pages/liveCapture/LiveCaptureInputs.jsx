import React from "react";
import styled from "styled-components";

import {
  getNewActionFromWizzardCommand,
  getLiveWizzardStateInputs,
} from "../../utils/liveWizzardFunctions";

import LiveCaptureInput from "./LiveCaptureInput";

const LiveCaptureInputs = ({
  wizzardCommands,
  allWizzardCommands,
  teams,
  wizzardState,
  handleSlotClick,
  verticalLayout,
  allActions,
  players,
  match,
  competition,
  totalSeconds,
  showTeamColours,
  newWizzardAction,
}) => {
  const inputOptions = newWizzardAction?.actionType
    ? getLiveWizzardStateInputs({
        wizzardState,
        allActions,
        players,
        teams,
        match,
        competition,
        allWizzardCommands,
      })
    : null;
  const showInputOptions = inputOptions;
  const showCommandOptions = !inputOptions;

  const newVerticalLayout = inputOptions
    ? inputOptions.reduce((acc, val) => (val.player ? true : acc), false)
      ? false
      : verticalLayout
    : verticalLayout;

  return (
    <Container>
      {showInputOptions && (
        <InputOptionsWrapper verticalLayout={newVerticalLayout}>
          {inputOptions.map((option) => {
            if (option.inputDisabled) {
              return (
                <ButtonSlot
                  key={option.key}
                  verticalLayout={newVerticalLayout}
                  slotType="blue"
                />
              );
            }
            return (
              <ButtonSlot
                key={option.key}
                verticalLayout={newVerticalLayout}
                slotType="purple"
                onClick={() => {
                  handleSlotClick({ option });
                }}
              >
                <LiveCaptureInput
                  option={option}
                  teams={teams}
                  newWizzardAction={newWizzardAction}
                  defaultColours={match.defaultColours}
                  verticalLayout={newVerticalLayout}
                  showTeamColours={showTeamColours}
                />
              </ButtonSlot>
            );
          })}
        </InputOptionsWrapper>
      )}
      {showCommandOptions && (
        <CommandsOptionsWrapper>
          {wizzardCommands.map((inputObject) => {
            const dispatchAction = inputObject.showOptionsInWizzard
              ? getNewActionFromWizzardCommand({
                  wizzardCommand: inputObject.wizzardCommand,
                  wizzardState,
                  allActions,
                  teams,
                  match,
                  competition,
                  matchTimeSeconds: match.matchDuration * 60 - totalSeconds,
                  allWizzardCommands,
                })
              : null;

            const options = inputObject.showOptionsInWizzard
              ? getLiveWizzardStateInputs({
                  wizzardState: [...wizzardState, dispatchAction],
                  allActions,
                  players,
                  teams,
                  match,
                  competition,
                  allWizzardCommands,
                })
                  .map((o) => {
                    o.inputObject = inputObject;
                    return o;
                  })
                  .filter((option) => !option.inputDisabled)
              : null;

            const inputOptionsVerticalLayout = false;

            if (options && options.length > 0) {
              return (
                <InputOptionsWrapper
                  verticalLayout={false}
                  key={inputObject.wizzardCommand}
                >
                  {options.map((option) => {
                    return (
                      <ButtonSlot
                        key={option.key}
                        verticalLayout={inputOptionsVerticalLayout}
                        slotType="green"
                        slotWidth={`${100 / options.length - 1}%`}
                        onClick={() => {
                          handleSlotClick({ option });
                        }}
                      >
                        <LiveCaptureInput
                          option={option}
                          teams={teams}
                          newWizzardAction={newWizzardAction}
                          defaultColours={match.defaultColours}
                          verticalLayout={inputOptionsVerticalLayout}
                          showTeamColours={showTeamColours}
                        />
                      </ButtonSlot>
                    );
                  })}
                </InputOptionsWrapper>
              );
            } else {
              return (
                <ButtonSlot
                  key={inputObject.wizzardCommand}
                  verticalLayout={verticalLayout}
                  slotType="red"
                  onClick={() => {
                    handleSlotClick({ option: inputObject });
                  }}
                >
                  <LiveCaptureInput
                    option={inputObject}
                    teams={teams}
                    newWizzardAction={newWizzardAction}
                    defaultColours={match.defaultColours}
                    verticalLayout={verticalLayout}
                    showTeamColours={showTeamColours}
                  />
                </ButtonSlot>
              );
            }
          })}
        </CommandsOptionsWrapper>
      )}
    </Container>
  );
};

export default LiveCaptureInputs;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  flex-grow: 1;
`;

const ButtonSlot = styled.div`
  display: flex;
  flex-direction: ${(props) => (!props.verticalLayout ? "row" : "column")};
  width: ${(props) =>
    props.verticalLayout ? "100%" : props.slotWidth ? props.slotWidth : "23%"};
  max-width: ${(props) =>
    props.verticalLayout ? "100%" : props.slotWidth ? props.slotWidth : "23%"};
  opacity: 0.95;
  &:hover {
    opacity: 1;
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  align-items: center;
  justify-content: center;
  margin: ${(props) => (props.noneOption ? "6px" : "2px")};
  height: 100%;
  flex: 1;
  ${"" /* border: 3px solid ${(props) => props.slotType}; */}
`;

const InputOptionsWrapper = styled.div`
  display: flex;
  flex-direction: ${(props) => (!props.verticalLayout ? "row" : "column")};
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
  flex-grow: ${(props) => (props.verticalLayout ? 1 : 0)};
  width: 100%;
  justify-content: space-between;
  margin-bottom: 5px;
  ${"" /* border: 1px solid pink; */}
`;

const CommandsOptionsWrapper = styled.div`
  display: flex;

  flex-direction: ${(props) => (props.verticalLayout ? "row" : "column")};
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  flex-grow: 1;
  ${"" /* border: 1px solid yellow; */}
`;

import React from "react";
import styled from "styled-components";

import WizzardDataInput from "./WizzardDataInput";

import { PROCESS_DATA_INPUT } from "../../hooks/wizzardTypes";

function WizzardDataInputs({
  match,
  dataInput,
  teams,
  dataInputOptions,
  dispatchWizzardState,
  videoState,
  newAction,
  slotIdArray,
  allActions,
  localData,
  competition,
}) {
  return (
    <>
      {dataInputOptions.length > 0 &&
        slotIdArray.slice(0, 5).map((slotId, index) => {
          const dataInputOption = dataInputOptions.find(
            (d) => !d.inputDisabled && d.slotNumber === index + 1
          );
          if (dataInputOption) {
            return (
              <ButtonSlot
                key={slotId}
                flex={1}
                onClick={() => {
                  dispatchWizzardState({
                    type: PROCESS_DATA_INPUT,
                    payload: {
                      value: dataInputOption,
                      playedSeconds: videoState.playedSeconds,
                      match,
                      allActions,
                      source: "source1",
                      competition,
                    },
                  });
                }}
                id={slotId}
              >
                <WizzardDataInput
                  dataInputOption={dataInputOption}
                  teams={teams}
                  newAction={newAction}
                  match={match}
                  localData={localData}
                  competition={competition}
                />
              </ButtonSlot>
            );
          } else {
            if (index === 4 && dataInput.optional) {
              return (
                <ButtonSlot
                  flex={1}
                  key={slotId}
                  noneOption={true}
                  onClick={() => {
                    dispatchWizzardState({
                      type: PROCESS_DATA_INPUT,
                      payload: {
                        value: {
                          inputType: dataInput.inputType,
                          input: dataInput.input,
                          currentInputIndex: dataInput.inputIndex,
                          actionType: dataInput.actionType,
                          option: "none",
                          competition,
                        },
                        playedSeconds: videoState.playedSeconds,
                        match,
                        allActions,
                        source: "source2",
                      },
                    });
                  }}
                  id={slotIdArray[index]}
                >
                  <WizzardDataInput
                    dataInputOption={{
                      inputType: "string",
                      optionString: "none",
                      colour: "gray",
                      textColour: "white",
                    }}
                    teams={teams}
                    newAction={newAction}
                    match={match}
                    localData={localData}
                    competition={competition}
                  />
                </ButtonSlot>
              );
            } else {
              return <ButtonSlot flex={1} key={slotId} />;
            }
          }
        })}
    </>
  );
}

export default WizzardDataInputs;

const ButtonSlot = styled.div`
  display: flex;
  width: 105px;
  opacity: 0.8;
  &:hover {
    opacity: 1;
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  align-items: center;
  justify-content: center;
  font-size: 12px;
  align-items: stretch;
  margin: ${(props) => (props.noneOption ? "6px" : "2px")};
`;

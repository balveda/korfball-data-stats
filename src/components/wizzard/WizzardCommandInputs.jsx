import React from "react";
import styled from "styled-components";

import WizzardCommandInput from "./WizzardCommandInput";

import { PROCESS_WIZZARD_COMMAND } from "../../hooks/wizzardTypes";

function WizzardCommandInputs({
  match,
  allActions,
  teams,
  wizzardOptions,
  dispatchWizzardState,
  newAction,
  videoState,
  slotIdArray,
  localData,
  competition,
}) {
  return (
    <>
      {wizzardOptions.length > 0 &&
        slotIdArray.slice(0, 5).map((slotId, index) => {
          const command = wizzardOptions.find(
            (d) => d.slotNumber === index + 1
          );
          if (slotId && command) {
            return (
              <ButtonSlot
                flex={1}
                key={slotId}
                onClick={() => {
                  dispatchWizzardState({
                    type: PROCESS_WIZZARD_COMMAND,
                    payload: {
                      teams,
                      match,
                      allActions,
                      wizzardCommand: command.wizzardCommand,
                      createdAt: videoState.playedSeconds,
                      competition,
                    },
                  });
                }}
                id={slotId}
              >
                <WizzardCommandInput
                  command={command}
                  teams={teams}
                  action={newAction}
                  dispatchWizzardState={dispatchWizzardState}
                  localData={localData}
                  competition={competition}
                />
              </ButtonSlot>
            );
          } else {
            return <ButtonSlot flex={1} key={slotId} />;
          }
        })}
    </>
  );
}

export default WizzardCommandInputs;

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
  margin: ${(props) => (props.noneOption ? "6px" : "2px")};
  align-items: stretch;
`;

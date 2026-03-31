import React from "react";
import styled from "styled-components";

import PlayerCard from "../PlayerCard";
import { useDispatchUiState } from "../../context/UiContext";

import { getCurrentPlayersFromString } from "../../utils/wizzardFunctions";
import { CREATE_MODAL_OBJECT } from "../../context/uiStateTypes";

const PlayerCards = ({
  basePlayers,
  division,
  teams,
  currentAction,
  actions,
}) => {
  const dispatchUiState = useDispatchUiState();
  const players = getCurrentPlayersFromString({
    action: currentAction,
    playersSelectString: division.selectString,
    actions,
    basePlayers,
  });

  return (
    <Container>
      {players.map((player) => {
        return (
          <PlayerSlot
            key={player.playerId}
            onClick={(event) =>
              dispatchUiState({
                type: CREATE_MODAL_OBJECT,
                payload: {
                  value: {
                    modalType: "player",
                    playerId: player.playerId,
                    modalId: player.playerId,
                    x: event.clientX,
                    y: event.clientY,
                    customPosition: true,
                  },
                },
              })
            }
          >
            <PlayerCard player={player} teams={teams} />
          </PlayerSlot>
        );
      })}
    </Container>
  );
};

export default PlayerCards;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  font-size: 14px;
  width: 100%;
  height: 105px;
  padding: 5px;
  opacity: 0.8;
`;

const PlayerSlot = styled.div`
  display: flex;
  margin: 2px;
  flex: 1;
`;

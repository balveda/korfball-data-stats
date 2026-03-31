import React from "react";
import styled from "styled-components";
import { Close } from "@styled-icons/material/Close";
import Backdrop from "components/base/Backdrop";

import WkPlayerData from "../WkPlayerData";

const CommentaryWkPlayerModal = ({
  playerUrl,
  competitionId,
  closeFunction,
  matchId,
  players,
  actions,
  handleSetActivePlayer,
}) => {
  return (
    <Container>
      <Backdrop closeFunction={closeFunction} />
      <InnerContainer>
        <CloseIcon size={30} onClick={() => closeFunction()} />
        <WkPlayerData
          playerUrl={playerUrl}
          competitionId={competitionId}
          matchId={matchId}
          players={players}
          actions={actions}
          handleSetActivePlayer={handleSetActivePlayer}
        />
      </InnerContainer>
    </Container>
  );
};

export default CommentaryWkPlayerModal;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  background-color: ${(props) => props.theme.commentary.colours.mainBackground};
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
  padding-bottom: 20px;
  width: 100%;
  margin: 10px auto;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
`;

const InnerContainer = styled.div`
  display: flex;
  width: 100%;
  position: relative;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
  background-color: ${(props) => props.theme.commentary.colours.mainBackground};
  margin: 0 auto;
  z-index: 10000;
`;

const CloseIcon = styled(Close)`
  position: absolute;
  top: 0;
  right: 5px;
  z-index: 100000;
  border-radius: 50%;
  cursor: pointer;
  width: 40px;
  height: 40px;
  opacity: 0.8;
  border-radius: 50%;
  border: 1px solid transparent;
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  &:hover {
    opacity: 1;
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  }
`;

import React from "react";
import styled from "styled-components";
import { Close } from "@styled-icons/material/Close";
import Backdrop from "components/base/Backdrop";

import WkTeam from "../WkTeam";

const CommentaryWkTeamModal = ({
  competitionId,
  closeFunction,
  matchId,
  players,
  actions,
  teamUrl,
  editTeam,
  setEditTeam,
  handleSaveTeam,
  matchTeams,
}) => {
  return (
    <Container>
      <Backdrop closeFunction={closeFunction} />
      <InnerContainer>
        <CloseIcon size={30} onClick={() => closeFunction()} />
        <WkTeam
          teamUrl={teamUrl}
          competitionId={competitionId}
          matchId={matchId}
          players={players}
          actions={actions}
          editTeam={editTeam}
          setEditTeam={setEditTeam}
          handleSaveTeam={handleSaveTeam}
          matchTeams={matchTeams}
        />
      </InnerContainer>
    </Container>
  );
};

export default CommentaryWkTeamModal;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  background-color: ${(props) => props.theme.commentary.colours.mainBackground};
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
  padding-bottom: 20px;
  width: 100%;
  margin: 10px auto;
  position: absolute;
  top: 0;
  left: 0;
  flex-grow: 1;
  min-height: 100vh;
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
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
  width: 36px;
  height: 36px;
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

import React, { useRef, useEffect, useState } from "react";
import styled from "styled-components";

import { useUiState } from "../../context/UiContext";

import { Close } from "@styled-icons/material/Close";
import { Logout } from "@styled-icons/material/Logout";

import ModalContainer from "./base/ModalContainer";
import CustomScrollContainer from "./../common/CustomScrollContainer";

import ManualCommentaryPlayer from "./ManualCommentaryPlayer";

const CommentarySubInModal = ({
  players,
  teams,
  pendingSub,
  setPendingSub,
  handleSetPendingSub,
  showInputControls,
  match,
  showFullScreen,
  handleSetActivePlayer,
  selectedSlot,
  commentaryData,
  handleSavePlayer,
  dispatchCommentaryData,
}) => {
  const { showTeamColours } = commentaryData;
  const uiState = useUiState();
  const topSectionRef = useRef();
  const [bottomSectionHeight, setBottomSectionHeight] = useState(0);

  const subbingOff = !!pendingSub.playerOutId;
  const mainPlayerId = subbingOff
    ? pendingSub.playerOutId
    : pendingSub.playerInId;

  const mainPlayer = players.find((p) => p.playerId === mainPlayerId);
  const team = teams.find((t) => t.teamId === mainPlayer.teamId);

  let availablePlayers = [];
  let showSubIntoAttack = false;
  let showSubIntoDefence = false;
  let showSubIntoSubs = subbingOff;

  const attackDivisionLabel = `${mainPlayer.divisionLabel.substring(0, 4)}${
    match.phase === 0 ? "A" : "D"
  }`;

  const defenceDivisionLabel = `${mainPlayer.divisionLabel.substring(0, 4)}${
    match.phase === 0 ? "D" : "A"
  }`;

  const subDivisionLabel = mainPlayer
    ? `${mainPlayer.divisionLabel.substring(0, 4)}Sub`
    : null;

  if (subbingOff) {
    availablePlayers = players.filter((player) => {
      return (
        player.divisionLabel === subDivisionLabel &&
        player.playerGender === mainPlayer.playerGender
      );
    });
  } else {
    const numberOfPlayersInAttack = players.reduce((acc, val) => {
      return val.divisionLabel === attackDivisionLabel &&
        val.playerGender === mainPlayer.playerGender
        ? acc + 1
        : acc;
    }, 0);

    const numberOfPlayersInDefence = players.reduce((acc, val) => {
      return val.divisionLabel === defenceDivisionLabel &&
        val.playerGender === mainPlayer.playerGender
        ? acc + 1
        : acc;
    }, 0);

    showSubIntoAttack = numberOfPlayersInAttack < 2;
    showSubIntoDefence = numberOfPlayersInDefence < 2;

    availablePlayers = players.filter((player) => {
      return (
        player.divisionLabel !== subDivisionLabel &&
        player.teamId === mainPlayer.teamId &&
        player.playerId !== mainPlayer.playerId &&
        player.playerGender === mainPlayer.playerGender
      );
    });
  }
  useEffect(() => {
    if (!bottomSectionHeight) {
      setBottomSectionHeight(
        topSectionRef?.current
          ? uiState.windowHeight -
              topSectionRef.current.getBoundingClientRect().height -
              20
          : 0
      );
    }
  }, [bottomSectionHeight, uiState.windowHeight]);

  const scrollbarStyle = {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    height: showFullScreen
      ? `${bottomSectionHeight}px`
      : `${availablePlayers < 2 ? "300px" : "440px"}`,
  };
  return (
    <ModalContainer
      closeFunction={setPendingSub}
      showFullScreen={showFullScreen}
      maxWidth={600}
    >
      <TopSection ref={topSectionRef}>
        <CloseIcon onClick={() => setPendingSub(null)} />
        <HeaderRow>{`Player ${subbingOff ? "out" : "in"}`}</HeaderRow>
        <CommentaryPlayerWrapper>
          <ManualCommentaryPlayer
            modalSubType={`sub${subbingOff ? "In" : "Out"}`}
            isModalHeaderPlayer={true}
            player={mainPlayer}
            teams={teams}
            pendingSub={pendingSub}
            showInputControls={showInputControls}
            showFullScreen={showFullScreen}
            handleSetActivePlayer={handleSetActivePlayer}
            commentaryData={commentaryData}
            showTeamColours={showTeamColours}
          />
        </CommentaryPlayerWrapper>
        {(showSubIntoAttack || showSubIntoDefence || showSubIntoSubs) && (
          <ModalRow>
            {showSubIntoAttack && (
              <MetaButton
                colour={team.colour}
                textColour={team.textColour}
                onClick={() =>
                  handleSetPendingSub({
                    playerInId: mainPlayer.playerId,
                    targetDivision: attackDivisionLabel,
                  })
                }
              >
                <SubInIcon />
                <ButtonText>Move to attack</ButtonText>
              </MetaButton>
            )}
            {showSubIntoDefence && (
              <MetaButton
                colour={team.colour}
                textColour={team.textColour}
                onClick={() =>
                  handleSetPendingSub({
                    playerInId: mainPlayer.playerId,
                    targetDivision: defenceDivisionLabel,
                  })
                }
              >
                <SubInIcon />
                <ButtonText>Move to defence</ButtonText>
              </MetaButton>
            )}
          </ModalRow>
        )}
        <HeaderRow>
          {availablePlayers.length > 0 &&
            `Select player ${subbingOff ? "in" : "out"}`}
        </HeaderRow>
      </TopSection>
      {bottomSectionHeight > 0 && (
        <CustomScrollContainer style={scrollbarStyle}>
          <PlayersListWrapper>
            {availablePlayers.map((player, index) => {
              return (
                <CommentaryPlayerWrapper key={player.playerId}>
                  <ManualCommentaryPlayer
                    modalSubType={`sub${subbingOff ? "In" : "Out"}`}
                    subClickDisabled={false}
                    player={player}
                    teams={teams}
                    pendingSub={pendingSub}
                    setPendingSub={setPendingSub}
                    handleSetPendingSub={handleSetPendingSub}
                    showInputControls={showInputControls}
                    showFullScreen={showFullScreen}
                    thisPlayerIsSelected={selectedSlot === index + 1}
                    commentaryData={commentaryData}
                    showTeamColours={showTeamColours}
                    handleSavePlayer={handleSavePlayer}
                    dispatchCommentaryData={dispatchCommentaryData}
                  />
                </CommentaryPlayerWrapper>
              );
            })}
          </PlayersListWrapper>
        </CustomScrollContainer>
      )}
    </ModalContainer>
  );
};

export default CommentarySubInModal;

const TopSection = styled.div`
  display: flex;
  flex-direction: column;
`;

const HeaderRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 0 0 4px 0;
  padding: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text3}px;
  border-bottom: 1px solid
    ${(props) => props.theme.commentary.colours.modalDivider};
  opacity: 0.8;
`;

const ModalRow = styled.div`
  display: flex;
  flex-direction: row;
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
  justify-content: center;
`;

const CloseIcon = styled(Close)`
  position: absolute;
  top: 10px;
  right: 14px;
  z-index: 100000;
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  color: ${(props) => props.theme.colours.buttonTextColour};
  border-radius: 50%;
  cursor: pointer;
  width: ${(props) => props.theme.commentary.fontSizes.text1}px;
  height: ${(props) => props.theme.commentary.fontSizes.text1}px;
  opacity: 0.8;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: 0.9;
  }
  padding: 2px;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 2px solid ${(props) => props.textColour};
    opacity: 1;
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  padding: 5px;
  opacity: 1;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  border: 2px solid transparent;
  user-select: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  width: ${[(props) => (props.width ? props.width : null)]};
`;

const CommentaryPlayerWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  border-radius: 5px;
  color: ${(props) => props.textColour};
  width: 100%;
  margin-bottom: ${(props) =>
    props.genderDivider
      ? props.showFullScreen
        ? 0
        : "2px"
      : props.showFullScreen
      ? 0
      : "2px"};
  padding-right: 5px;
  position: relative;
`;

const PlayersListWrapper = styled.div`
  display: flex;
  flex-direction: column;
`;

const SubInIcon = styled(Logout)`
  transform: rotate(180deg);
  cursor: pointer;
  align-item: left;
  height: ${(props) => props.theme.commentary.fontSizes.text1}px;
  margin-left: 10px;
  margin-top: 5px;
`;

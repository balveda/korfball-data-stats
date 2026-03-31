import React from "react";
import styled from "styled-components";

import { Droppable, Draggable } from "@hello-pangea/dnd";

import { Add } from "@styled-icons/material/Add";
import { GppGood } from "@styled-icons/material/GppGood";
import { FmdBad } from "@styled-icons/material/FmdBad";
import { ImportExport } from "@styled-icons/material/ImportExport";

import CustomIcon from "../common/CustomIcon";
import ManualCommentaryPlayer from "./ManualCommentaryPlayer";

const ManualCommentaryDivision = ({
  divisionObject,
  teams,
  pendingSub,
  handleSetPendingSub,
  showInputControls,
  handleSetActivePlayer,
  topDivision,
  dragNotification,
  showFullScreen,
  activePlayerId,
  handleDeletePlayer,
  handleAddPlayer,
  match,
  sortByGender,
  selectedSlot,
  attackTeamId,
  commentaryData,
  processTeamGoalUpDown,
  handleSwitchTeamAttackDefence,
  handleShowPlayer,
  showTeamColours,
  divisionObjects,
  handleSavePlayer,
  dispatchCommentaryData,
}) => {
  const isSubDivision = divisionObject.divisionLabel.substring(4, 5) === "S";
  const divisionPlayers = divisionObject.divisionPlayers;

  const team = teams.find((t) => t.teamId === divisionObject.teamId);

  const malePlayers = divisionPlayers.reduce((acc, val) => {
    return val.playerGender === "male" ? acc + 1 : acc;
  }, 0);
  const femalePlayers = divisionPlayers.reduce((acc, val) => {
    return val.playerGender === "female" ? acc + 1 : acc;
  }, 0);

  const showAddPlayerButton =
    showInputControls && isSubDivision && !activePlayerId;

  const divisionComplete = malePlayers === 2 && femalePlayers === 2;

  const numberOfMaleSubs = isSubDivision
    ? divisionPlayers.reduce((acc, val) => {
        return val.playerGender === "male" ? acc : acc + 1;
      }, 0)
    : 0;

  const numberOfFemaleSubs = isSubDivision
    ? divisionPlayers.reduce((acc, val) => {
        return val.playerGender === "female" ? acc : acc + 1;
      }, 0)
    : 0;

  const showSwitchTeamAttackDefenceIcon =
    showInputControls && !isSubDivision && divisionObject.isMiddleDivision;

  const isDropDisabled = divisionPlayers.length === 4 && !isSubDivision;

  return (
    <Container showFullScreen={showFullScreen}>
      {!showFullScreen && (
        <>
          {topDivision && !showInputControls && (
            <DivisionTitle>
              <DivisionTitleText>{divisionObject.label}</DivisionTitleText>
            </DivisionTitle>
          )}
          {showInputControls && (
            <HeaderWithStatus>
              <DivisionLabelInline>{`${divisionObject.label}${
                dragNotification ? ` - ${dragNotification.message}` : ``
              }`}</DivisionLabelInline>
              {showSwitchTeamAttackDefenceIcon && (
                <SwitchTeamAttackDefenceIcon
                  onClick={() => handleSwitchTeamAttackDefence(team.teamId)}
                />
              )}
              <StatusSection>
                {!isSubDivision &&
                  [0, 1, 2, 3].map((playerIndex) => {
                    const playerInDivision =
                      playerIndex < 2
                        ? femalePlayers - playerIndex > 0
                          ? true
                          : false
                        : malePlayers - (playerIndex - 2) > 0
                        ? true
                        : false;
                    return (
                      <CustomIcon
                        key={playerIndex}
                        iconType={playerIndex < 2 ? "female" : "male"}
                        height={28}
                        width={22}
                        color="white"
                        margin={0}
                        opacity={playerInDivision ? 0.8 : 0.2}
                      />
                    );
                  })}
                {isSubDivision && numberOfMaleSubs > 0 && (
                  <SubIconsSection>
                    <CustomIcon
                      iconType="male"
                      height={28}
                      width={22}
                      color="white"
                      margin={0}
                      opacity={0.8}
                    />
                    <SubIconsSectionText>{` x ${numberOfMaleSubs}`}</SubIconsSectionText>
                  </SubIconsSection>
                )}
                {isSubDivision && numberOfFemaleSubs > 0 && (
                  <SubIconsSection>
                    <CustomIcon
                      iconType="female"
                      height={28}
                      width={22}
                      color="white"
                      margin={0}
                      opacity={0.8}
                    />{" "}
                    <SubIconsSectionText>{` x ${numberOfFemaleSubs}`}</SubIconsSectionText>
                  </SubIconsSection>
                )}
                {!isSubDivision ? (
                  divisionComplete ? (
                    <GoodIcon />
                  ) : (
                    <BadIcon />
                  )
                ) : null}
              </StatusSection>
            </HeaderWithStatus>
          )}

          {!showInputControls && !topDivision && (
            <DivisionLabel>{divisionObject.label}</DivisionLabel>
          )}
        </>
      )}
      <Droppable
        droppableId={divisionObject.divisionLabel}
        isDropDisabled={isDropDisabled}
        ignoreContainerClipping={true}
      >
        {(provided) => (
          <DivisionContainer
            {...provided.droppableProps}
            ref={provided.innerRef}
            error={
              showInputControls && dragNotification && !dragNotification.valid
            }
            valid={
              showInputControls && dragNotification && dragNotification.valid
            }
            hideBorder={
              !showInputControls ||
              divisionPlayers.length === 4 ||
              (isSubDivision && malePlayers + femalePlayers > 0)
            }
            isSubDivision={isSubDivision}
          >
            {divisionPlayers.map((player, index) => {
              const playerRole = player.divisionLabel.substring(4, 5);
              const isInAttackNow = match
                ? ((match.phase === 0 && playerRole === "A") ||
                    (match.phase === 1 && playerRole === "D")) &&
                  player.teamId === attackTeamId
                : false;
              const thisPlayerIsSelected =
                isInAttackNow && index === selectedSlot - 1;
              return (
                <Draggable
                  draggableId={player.playerId.toString()}
                  index={index}
                  isDragDisabled={!showInputControls}
                  key={player.playerId}
                >
                  {(dragProvided) => (
                    <>
                      <CommentaryPlayerWrapper
                        showFullScreen={showFullScreen}
                        {...dragProvided.draggableProps}
                        {...dragProvided.dragHandleProps}
                        ref={dragProvided.innerRef}
                        genderDivider={sortByGender && index === 1}
                      >
                        <ManualCommentaryPlayer
                          player={player}
                          teams={teams}
                          pendingSub={pendingSub}
                          handleSetPendingSub={handleSetPendingSub}
                          showInputControls={showInputControls}
                          handleSetActivePlayer={handleSetActivePlayer}
                          showFullScreen={showFullScreen}
                          activePlayerId={activePlayerId}
                          handleDeletePlayer={handleDeletePlayer}
                          match={match}
                          thisPlayerIsSelected={
                            !pendingSub && thisPlayerIsSelected
                          }
                          commentaryData={commentaryData}
                          processTeamGoalUpDown={processTeamGoalUpDown}
                          handleShowPlayer={handleShowPlayer}
                          showTeamColours={showTeamColours}
                          isSubDivision={isSubDivision}
                          divisionObjects={divisionObjects}
                          dispatchCommentaryData={dispatchCommentaryData}
                          handleSavePlayer={handleSavePlayer}
                        />
                      </CommentaryPlayerWrapper>
                      {dragProvided.placeholder}
                    </>
                  )}
                </Draggable>
              );
            })}
            {provided.placeholder}
          </DivisionContainer>
        )}
      </Droppable>
      {showAddPlayerButton && (
        <ButtonRow>
          <MetaButton
            onClick={() =>
              handleAddPlayer({
                teamId: team.teamId,
                playerGender: "female",
              })
            }
          >
            <AddIcon />
            <ButtonText>Add female player</ButtonText>
          </MetaButton>
          <MetaButton
            onClick={() =>
              handleAddPlayer({
                teamId: team.teamId,
                playerGender: "male",
              })
            }
          >
            <AddIcon />
            <ButtonText>Add male player</ButtonText>
          </MetaButton>
        </ButtonRow>
      )}
    </Container>
  );
};
export default ManualCommentaryDivision;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  padding: ${(props) => (props.showFullScreen ? 0 : "5px 0")};
  height: ${(props) => (props.showFullScreen ? "100%" : null)};
  margin-bottom: 2px;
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
`;

const SubIconsSection = styled.div`
  display: flex;
  align-items: center;
`;

const SubIconsSectionText = styled.div`
  display: flex;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 2px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  padding: 5px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `2px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : "2px solid transparent"};
  user-select: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  width: ${(props) => (props.width ? props.width : null)};
`;

const DivisionContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  align-items: flex-start;
  padding: 0 5px;
  width: 100%;
  border-radius: 10px;
  min-height: ${(props) =>
    props.isSubDivision
      ? "120px"
      : `${props.theme.commentary.fontSizes.text1 * 4}px`};
  border: 3px solid
    ${(props) =>
      props.error
        ? "red"
        : props.valid
        ? "green"
        : props.hideBorder
        ? "transparent"
        : "silver"};
`;

const DivisionTitle = styled.div`
  display: flex;
  flex-direction: row;
  margin: 0 auto 10px auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
  padding: 10px;
  color: ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  border-radius: 4px;
  user-select: none;
`;

const DivisionTitleText = styled.div`
  display: flex;
  flex-direction: row;
  margin: 0 5px 0 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
`;

const DivisionLabel = styled.div`
  display: flex;
  flex-direction: row;
  margin: 0 auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const DivisionLabelInline = styled.div`
  display: flex;
  flex-direction: row;
  margin: 5px 5px 5px 15px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const HeaderWithStatus = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
`;

const StatusSection = styled.div`
  display: flex;
  flex-direction: row;
  margin: 0 10px 0 auto;
`;

const AddIcon = styled(Add)`
  align-item: left;
  margin-left: 10px;
  width: 32px;
  height: 32px;
`;

const ButtonRow = styled.div`
  display: flex;
  width: 100%;
  flex-direction: row;
  justify-content: space-around;
  margin-top: 10px;
`;

const GoodIcon = styled(GppGood)`
  align-item: left;
  height: 28px;
  width: 28px;
  opacity: 0.8;
  margin-left: 4px;
`;

const BadIcon = styled(FmdBad)`
  align-item: left;
  height: 28px;
  width: 28px;
  opacity: 0.8;
  margin-left: 4px;
  color: red;
`;

const SwitchTeamAttackDefenceIcon = styled(ImportExport)`
  align-item: left;
  height: 28px;
  width: 28px;
  opacity: 0.8;
  margin-left: 4px;
  cursor: pointer;
`;

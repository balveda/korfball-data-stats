import React from "react";
import styled from "styled-components";

import { useUiState } from "../../context/UiContext";

import WkCommentaryDivision from "./WkCommentaryDivision";

import {
  getLeftAndRightDivisionObjects,
  getDivisionData,
} from "../../utils/commentaryHelperFunctions";

const WkCommentaryTeamPlayers = ({
  match,
  players,
  teams,
  showInputControls,
  attackTeamId,
  actions,
  handleSetActivePlayer,
  showFullScreen,
  activePlayerId,
  handleDeletePlayer,
  handleAddPlayer,
  commentaryData,
  sortByGender,
  processTeamGoalUpDown,
  shouldConvertNamesToTitleCase,
  handleShowPlayer,
  forceOnlyTwoDivisions,
}) => {
  const uiState = useUiState();
  const scoreActions = actions;
  const { leftSideDivisionObjects, rightSideDivisionObjects } =
    getLeftAndRightDivisionObjects({ teams, match, attackTeamId });

  const showTeamsSideBySide = !showFullScreen && uiState.windowWidth > 500;

  const responsiveShowInputControls =
    showInputControls && uiState.windowWidth > 700;

  const reverseTeams = !leftSideDivisionObjects[0].isAttackTeam;
  const numberOfDivsionsPerTeam = forceOnlyTwoDivisions
    ? 2
    : !responsiveShowInputControls && showFullScreen
    ? 1
    : 3;

  let displayDivisionObjects = [
    leftSideDivisionObjects.slice(0, numberOfDivsionsPerTeam),
    rightSideDivisionObjects.slice(0, numberOfDivsionsPerTeam),
  ];

  return (
    <Container showInputControls={showInputControls}>
      <TeamsSection
        showTeamsSideBySide={showTeamsSideBySide}
        reverseTeams={reverseTeams}
      >
        {displayDivisionObjects.map((divisionObjects, topLevelIndex) => {
          return (
            <TeamSection key={`index${topLevelIndex}`}>
              {divisionObjects.map((divisionObject, index) => {
                const divisionData = getDivisionData({
                  divisionObject: {
                    ...divisionObject,
                    isLeftSideTeam: topLevelIndex === 0,
                    divisionIndex: index,
                  },
                  match,
                  attackTeamId,
                  scoreActions,
                });

                return (
                  <WkCommentaryDivision
                    key={divisionObject.divisionLabel}
                    divisionData={divisionData}
                    players={players}
                    teams={teams}
                    showInputControls={responsiveShowInputControls}
                    handleSetActivePlayer={handleSetActivePlayer}
                    topDivision={index === 0}
                    showFullScreen={showFullScreen}
                    match={match}
                    activePlayerId={activePlayerId}
                    handleDeletePlayer={handleDeletePlayer}
                    handleAddPlayer={handleAddPlayer}
                    attackTeamId={attackTeamId}
                    actions={actions}
                    sortByGender={sortByGender}
                    commentaryData={commentaryData}
                    processTeamGoalUpDown={processTeamGoalUpDown}
                    shouldConvertNamesToTitleCase={
                      shouldConvertNamesToTitleCase
                    }
                    handleShowPlayer={handleShowPlayer}
                    showTeamColours={commentaryData.showTeamColours}
                  />
                );
              })}
            </TeamSection>
          );
        })}
      </TeamsSection>
    </Container>
  );
};

export default WkCommentaryTeamPlayers;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  margin: 0 auto;
`;

const TeamsSection = styled.div`
  display: flex;
  width: 100%;
  flex: ${(props) => (props.showTeamsSideBySide ? 1 : null)};
  flex-direction: ${(props) =>
    props.showTeamsSideBySide
      ? "row"
      : !props.reverseTeams
      ? "column"
      : "column-reverse"};
  position: relative;
  ${
    "" /* padding-right: ${(props) => (props.showTeamsSideBySide ? '15px' : null)}; */
  }
`;

const TeamSection = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
`;

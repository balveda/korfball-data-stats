import React from "react";
import styled from "styled-components";

import { useUiState } from "../../context/UiContext";

import LiveCaptureMatchDivision from "./LiveCaptureMatchDivision";

import {
  getLeftAndRightDivisionObjects,
  getDivisionData,
} from "../../utils/commentaryHelperFunctions";

const LiveCaptureMatchPlayers = ({
  match,
  players,
  teams,
  attackTeamId,
  actions,
  handleSetActivePlayer,
  activePlayerId,
  sortByGender,
}) => {
  const uiState = useUiState();

  const scoreActions = actions;

  const { leftSideDivisionObjects, rightSideDivisionObjects } =
    getLeftAndRightDivisionObjects({ teams, match, attackTeamId });

  const showTeamsSideBySide = uiState.windowWidth > 500;

  const responsiveShowInputControls = uiState.windowWidth > 700;

  const reverseTeams = !leftSideDivisionObjects[0].isAttackTeam;
  const numberOfDivsionsPerTeam = 3;

  let displayDivisionObjects = [
    leftSideDivisionObjects.slice(0, numberOfDivsionsPerTeam),
    rightSideDivisionObjects.slice(0, numberOfDivsionsPerTeam),
  ];

  return (
    <Container>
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
                  <LiveCaptureMatchDivision
                    key={divisionObject.divisionLabel}
                    divisionData={divisionData}
                    players={players}
                    teams={teams}
                    showInputControls={responsiveShowInputControls}
                    handleSetActivePlayer={handleSetActivePlayer}
                    topDivision={index === 0}
                    match={match}
                    activePlayerId={activePlayerId}
                    attackTeamId={attackTeamId}
                    actions={actions}
                    sortByGender={sortByGender}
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

export default LiveCaptureMatchPlayers;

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

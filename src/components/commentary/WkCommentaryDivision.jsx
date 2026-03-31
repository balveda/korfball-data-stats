import React from "react";
import styled from "styled-components";

import WkCommentaryPlayer from "./WkCommentaryPlayer";
import SpriteIcon from "components/common/SpriteIcon";

const WkCommentaryDivision = ({
  players,
  teams,
  showInputControls,
  handleSetActivePlayer,
  topDivision,
  showFullScreen,
  activePlayerId,
  divisionData,
  match,
  sortByGender,
  commentaryData,
  processTeamGoalUpDown,
  handleShowPlayer,
  showTeamColours,
}) => {
  const divisionPlayers = players
    .filter((p) => p.divisionLabel === divisionData.divisionLabel)
    .map((p, index) => {
      p.index = index;
      return p;
    });

  const team = divisionPlayers.length
    ? teams.find((t) => t.teamId === divisionPlayers[0].teamId)
    : null;

  return (
    <Container showFullScreen={showFullScreen}>
      {!showFullScreen && (
        <>
          {topDivision && !showInputControls && (
            <DivisionTitle>
              {team && (
                <LogoWrapper>
                  <SpriteIcon item={team} height={18} />
                </LogoWrapper>
              )}
              <DivisionTitleText>{divisionData.label}</DivisionTitleText>
            </DivisionTitle>
          )}
          {showInputControls && (
            <HeaderWithStatus>
              <DivisionLabelInline>{divisionData.label}</DivisionLabelInline>
            </HeaderWithStatus>
          )}

          {!showInputControls && !topDivision && (
            <DivisionTitle>
              {team && (
                <LogoWrapper>
                  <SpriteIcon item={team} height={18} />
                </LogoWrapper>
              )}
              <DivisionTitleText>{divisionData.label}</DivisionTitleText>
            </DivisionTitle>
          )}
        </>
      )}

      <DivisionContainer>
        {divisionPlayers.map((player, index) => {
          return (
            <CommentaryPlayerWrapper
              key={player.playerId}
              showFullScreen={showFullScreen}
              genderDivider={sortByGender && index === 1}
            >
              <WkCommentaryPlayer
                player={player}
                teams={teams}
                showInputControls={showInputControls}
                handleSetActivePlayer={handleSetActivePlayer}
                showFullScreen={showFullScreen}
                activePlayerId={activePlayerId}
                match={match}
                commentaryData={commentaryData}
                processTeamGoalUpDown={processTeamGoalUpDown}
                handleShowPlayer={handleShowPlayer}
                showTeamColours={showTeamColours}
                biggestFontSize={25}
              />
            </CommentaryPlayerWrapper>
          );
        })}
      </DivisionContainer>
    </Container>
  );
};
export default WkCommentaryDivision;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: ${(props) => (props.showFullScreen ? "100%" : null)};
  width: 100%;
  padding: 2px;
  @media (${(props) => props.theme.device.tablet}) {
    padding: 10px;
  }
`;

const DivisionContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  align-items: flex-start;
  padding: 0 1px;
  width: 100%;
  border-radius: 10px;
  overflow-x: hidden;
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
  padding-right: 1px;
`;

const DivisionTitle = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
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

const LogoWrapper = styled.div`
  display: flex;
  margin-left: 5px;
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

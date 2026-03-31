import React from "react";
import styled from "styled-components";

import LiveCapturePlayer from "./LiveCapturePlayer";
import SpriteIcon from "../../components/common/SpriteIcon";

const LiveCaptureMatchDivision = ({
  divisionData,
  players,
  teams,
  showInputControls,
  handleSetActivePlayer,
  topDivision,
  activePlayerId,
  match,
  sortByGender,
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
    <Container>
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

      <DivisionContainer>
        {divisionPlayers.map((player, index) => {
          return (
            <CommentaryPlayerWrapper
              key={player.playerId}
              genderDivider={sortByGender && index === 1}
            >
              <LiveCapturePlayer
                player={player}
                teams={teams}
                showInputControls={showInputControls}
                handleSetActivePlayer={handleSetActivePlayer}
                activePlayerId={activePlayerId}
                match={match}
                biggestFontSize={25}
              />
            </CommentaryPlayerWrapper>
          );
        })}
      </DivisionContainer>
    </Container>
  );
};
export default LiveCaptureMatchDivision;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 10px;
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
  margin-bottom: ${(props) => (props.showFullScreen ? 0 : "2px")};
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

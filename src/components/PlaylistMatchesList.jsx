import React, { useRef } from "react";
import styled from "styled-components";

import SpriteIcon from "./common/SpriteIcon";
import PanelRow from "components/common/PanelRow";
import CustomScrollContainer from "./common/CustomScrollContainer";

import useOnClickOutside from "../hooks/onClickOutside";

const PlaylistMatchesList = ({
  matches,
  teams,
  goToMatch,
  currentAction,
  setShowMatchesList,
}) => {
  const containerRef = useRef();
  const containerHeight = matches.length > 5 ? 200 : matches.length * 35;
  const currentMatchIndex = matches.findIndex(
    (m) => m.matchId === currentAction.matchId
  );
  useOnClickOutside(containerRef, () => setShowMatchesList(false));

  const scrollTo = matches.length > 4 ? currentMatchIndex * 35 - 25 : null;

  return (
    <Container ref={containerRef}>
      <CustomScrollContainer forceHeight={containerHeight} scrollTo={scrollTo}>
        <MatchesWrapper>
          {matches.map((match, index) => {
            const homeTeam = teams.find((t) => t.teamId === match.wkHomeTeamId);
            const awayTeam = teams.find((t) => t.teamId === match.wkAwayTeamId);
            return (
              <MatchWrapper
                key={match.matchId}
                height={35}
                accent={index % 2 === 0}
                faded={index < currentMatchIndex}
                isCurrentMatch={match.matchId === currentAction.matchId}
                onClick={() => {
                  goToMatch({ match });
                }}
              >
                <LeftSide>
                  <SpriteIcon item={homeTeam} height={16} />
                  <TeamName left>{homeTeam.teamName}</TeamName>
                  <ScoreDiv>{match.homeScore}</ScoreDiv>
                </LeftSide>
                <RightSide>
                  <ScoreDiv left>{match.awayScore}</ScoreDiv>
                  <TeamName>{awayTeam.teamName}</TeamName>
                  <SpriteIcon item={awayTeam} height={16} />
                </RightSide>
              </MatchWrapper>
            );
          })}
        </MatchesWrapper>
      </CustomScrollContainer>
    </Container>
  );
};

export default PlaylistMatchesList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  font-size: 14px;
`;

const MatchWrapper = styled(PanelRow)`
  display: flex;
  cursor: pointer;
  padding: 5px 10px 5px 5px;
  opacity: ${(props) => (props.faded ? 0.5 : 1)};
  border: 1px solid
    ${(props) =>
      props.isCurrentMatch
        ? props.theme.colours.whiteOpacity40
        : "transparent"};
  &:hover {
    /* transform: translate3D(0, -1px, 0) scale(1.02); */
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
    background-color: ${(props) => props.theme.colours.rowBackgroundAccent};
    opacity: 1;
  }
`;

const MatchesWrapper = styled.div`
  display: flex;
  flex-direction: column;
`;

const LeftSide = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
`;

const RightSide = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  overflow: hidden;
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "left" : "right")};
  margin-right: ${(props) => (props.left ? "" : "5px")};
  padding-left: 5px;
  margin-left: 10px;
`;

const ScoreDiv = styled.div`
  width: 10px;
  text-align: ${(props) => (props.left ? "left" : "right")};
  margin: 5px;
`;

import React from "react";
import styled from "styled-components";
import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import CommentaryHeadToHeadRecord from "./CommentaryHeadToHeadRecord";
import CommentaryHeadToHeadMatches from "./CommentaryHeadToHeadMatches";
import TeamsWorldRanking from "components/TeamsWorldRanking";
import IconWrapper from "../common/IconWrapper";
import CommentaryLineUpsAnalysis from "./CommentaryLineUpsAnalysis";
import WkWorldChampionshipRecord from "components/WkWorldChampionshipRecord";
import CommentarySquads from "./CommentarySquads";

const CommentaryMatchHistoryElements = ({
  match,
  teams,
  wkData,
  historyElement,
  handleClickHistoryElement,
  players,
  handleShowPlayer,
  rankingObjects,
}) => {
  const { title, elementId, visible, errorMessage, checkHasData, teamId } =
    historyElement;
  const teamIds = [match.homeTeamId, match.awayTeamId];
  const { matches } = wkData;
  const headToHeadMatches = wkData.matches
    .filter(
      (match) =>
        teamIds.includes(match.homeTeamId) && teamIds.includes(match.awayTeamId)
    )
    .sort((a, b) => b.matchId - a.matchId);

  const commentaryTeamMatches = matches.filter(
    (m) =>
      [m.homeTeamId, m.awayTeamId].includes(teamId) && m.matchId < match.matchId
  );

  const hasData = checkHasData({
    headToHeadMatches,
    commentaryTeamMatches,
    players,
    wkPlayers: wkData.players,
  });

  if (!hasData) {
    return errorMessage ? (
      <Container>{errorMessage && <Title>{errorMessage}</Title>}</Container>
    ) : null;
  }

  return (
    <Container>
      <Title>
        {title}
        <MoreLessIconWrapper
          size={34}
          onClick={() => handleClickHistoryElement(elementId, !visible)}
        >
          {visible ? <LessIcon /> : <MoreIcon />}
        </MoreLessIconWrapper>
      </Title>
      <InnerContainer>
        {visible && elementId === "teamsWorldRankings" && (
          <TeamsWorldRanking teams={teams} />
        )}
        {visible && elementId === "headToHeadRecord" && (
          <CommentaryHeadToHeadRecord
            teams={teams}
            headToHeadMatches={headToHeadMatches}
          />
        )}
        {visible && elementId === "headToHeadMatches" && (
          <CommentaryHeadToHeadMatches
            teams={teams}
            headToHeadMatches={headToHeadMatches}
          />
        )}
        {visible && elementId === "teamLineUpsAnalysis" && (
          <CommentaryLineUpsAnalysis
            teams={teams}
            wkData={wkData}
            players={players}
            handleShowPlayer={handleShowPlayer}
          />
        )}
        {visible && elementId === "squads" && (
          <CommentarySquads
            teams={teams}
            wkData={wkData}
            handleShowPlayer={handleShowPlayer}
          />
        )}
        {visible && elementId === "worldChampionshipRecord" && (
          <WkWorldChampionshipRecord
            rankingObjects={rankingObjects}
            teams={teams}
            match={match}
          />
        )}
      </InnerContainer>
    </Container>
  );
};
export default CommentaryMatchHistoryElements;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-top: 10px;
  padding: 10px;
  background-color: ${(props) => props.theme.colours.buttonBackground};
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  /* border-left: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  border-right: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity40}; */
  justify-content: center;
`;

const MoreLessIconWrapper = styled(IconWrapper)`
  position: absolute;
  top: 8px;
  right: 4px;
`;

const Title = styled.div`
  display: flex;
  width: 100%;
  min-height: 50px;
  position: relative;
  align-items: center;
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
`;

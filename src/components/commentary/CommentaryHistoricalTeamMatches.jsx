import React from "react";
import styled from "styled-components";

import SpriteIcon from "../common/SpriteIcon";

const CommentaryHistoricalTeamMatches = ({ matches, teams, teamId }) => {
  const competitionYears = matches.reduce(
    (acc, val) => (acc.includes(val.year) ? acc : [...acc, val.year]),
    []
  );
  return (
    <Container>
      {competitionYears.map((year) => {
        return (
          <CompetitionWrapper key={year}>
            <CompetitionRow colour="#004e98" textColour="white">
              <SpriteIcon iconName="IKFLogo" height={24} />
              <CompetitionTitle>{`World Championships ${year}`}</CompetitionTitle>
            </CompetitionRow>
            {matches
              .filter((m) => m.year === year)
              .map((match, index) => {
                const firstTeam = teams.find((t) => t.teamId === teamId);
                const secondTeamId =
                  match.homeTeamId === teamId
                    ? match.awayTeamId
                    : match.homeTeamId;
                const secondTeam = teams.find((t) => t.teamId === secondTeamId);
                const secondTeamName =
                  match.homeTeamId === teamId ? match.awayTeam : match.homeTeam;
                let firstScore = 0;
                let secondScore = 0;
                const homeTeamFirst = match.homeTeamId === teamId;
                switch (homeTeamFirst) {
                  case false: {
                    firstScore = match.awayScore;
                    secondScore = match.homeScore;
                    break;
                  }
                  default:
                    firstScore = match.homeScore;
                    secondScore = match.awayScore;
                }
                const resultText =
                  firstScore > secondScore
                    ? "Won"
                    : firstScore < secondScore
                    ? "Lost"
                    : "Drawn";
                return (
                  <MatchRow
                    height={35}
                    accent={index % 2 === 0}
                    key={match.historicalMatchId}
                  >
                    <LeftSide>
                      <SpriteIcon item={firstTeam} height={16} />
                      <TeamNameDiv left>{firstTeam.teamName}</TeamNameDiv>
                    </LeftSide>
                    <MiddleDiv>
                      <ScoreDiv>{firstScore}</ScoreDiv>
                      <CenterScoreDiv>
                        <ScoreDiv>-</ScoreDiv>
                      </CenterScoreDiv>
                      <ScoreDiv>{secondScore}</ScoreDiv>
                    </MiddleDiv>
                    <RightSide>
                      {secondTeam ? (
                        <>
                          <TeamNameDiv>{secondTeam.teamName}</TeamNameDiv>
                          <SpriteIcon item={secondTeam} height={16} />
                        </>
                      ) : (
                        <>
                          <TeamNameDiv>{secondTeamName}</TeamNameDiv>
                        </>
                      )}
                    </RightSide>
                    <ResultDiv>{resultText}</ResultDiv>
                  </MatchRow>
                );
              })}
          </CompetitionWrapper>
        );
      })}
    </Container>
  );
};

export default CommentaryHistoricalTeamMatches;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 3px;
  padding: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  margin: 0 auto;
`;

const CompetitionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const MatchRow = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  text-decoration: none;
  width: 100%;
  padding: 5px 5px;
  align-items: center;
  min-height: 60px;
`;

const LeftSide = styled.div`
  display: flex;
  align-items: center;
  width: 40%;
`;

const RightSide = styled.div`
  display: flex;
  align-items: center;
  width: 40%;
`;

const TeamNameDiv = styled.div`
  display: flex;
  justify-content: ${(props) => (props.left ? "flex-start" : "flex-end")};
  margin-left: ${(props) => (props.left ? "5px" : "auto")};
  padding: 5px;
`;

const MiddleDiv = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 10%;
`;

const ScoreDiv = styled.div`
  display: flex;
  margin: 5px;
`;

const CenterScoreDiv = styled.div`
  display: flex;
  flex: 1;
  justify-content: center;
`;

const ResultDiv = styled.div`
  display: flex;
  margin-left: auto;
  padding: 5px 5px 5px 10px;
  align-content: right;
`;

const CompetitionRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  align-items: center;
  height: 40px;
  padding-left: 5px;
`;

const CompetitionTitle = styled.div`
  display: flex;
  margin-left: 5px;
`;

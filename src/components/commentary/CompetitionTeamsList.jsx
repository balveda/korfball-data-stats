import React from "react";
import styled from "styled-components";

import { TeamToken } from "components/common/Tokens";

const CompetitionTeamsList = ({ teams, title }) => {
  const showPoints = teams.reduce((acc, val) => {
    return !acc && val.points ? true : acc;
  }, false);
  const showGoals = teams.reduce((acc, val) => {
    return !acc && val.goalsFor ? true : acc;
  }, false);
  const showMatches = teams.reduce((acc, val) => {
    return !acc && val.showMatches ? true : acc;
  }, false);
  const showRanking = teams.reduce((acc, val) => {
    return !acc && val.ranking ? true : acc;
  }, false);
  return (
    <Container>
      <Row>
        {showRanking && <StatDiv></StatDiv>}
        <TeamWrapper>{title}</TeamWrapper>
        {showMatches && <StatDiv>M</StatDiv>}
        {showGoals && (
          <>
            <StatDiv>{`+ `}</StatDiv>
            <StatDiv>{`- `}</StatDiv>
          </>
        )}
        {showPoints && <StatDiv>P</StatDiv>}
      </Row>
      {teams.map((team, index) => {
        return (
          <Row key={team.teamId} accent={index % 2 === 0}>
            {showRanking && <StatDiv>{team.ranking}</StatDiv>}
            <TeamWrapper>
              <TeamToken team={team} showFullName={true} />
            </TeamWrapper>
            {showMatches && <StatDiv>{team.matches}</StatDiv>}
            {showGoals && (
              <>
                <StatDiv>{team.goalsFor}</StatDiv>
                <StatDiv>{team.goalsAgainst}</StatDiv>
              </>
            )}
            {showPoints && <StatDiv>{team.points}</StatDiv>}
          </Row>
        );
      })}
    </Container>
  );
};

export default CompetitionTeamsList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 0 auto;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px;
  align-items: center;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
`;

const StatDiv = styled.div`
  display: flex;
  width: 30px;
  align-items: center;
  justify-content: right;
  margin: 5px;
`;

const TeamWrapper = styled.div`
  display: flex;
  width: 70%;
  align-items: center;
  margin-left: 5px;
`;

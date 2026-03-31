import React from "react";
import styled from "styled-components";

import SpriteIcon from "../common/SpriteIcon";

const CommentaryHeadToHeadRecord = ({ teams, headToHeadMatches }) => {
  const matches = headToHeadMatches.sort((a, b) => b.matchId - a.matchId);

  return (
    <Container>
      {teams.map((team, index) => {
        const won = matches.reduce((acc, val) => {
          return val.homeTeamId === team.teamId
            ? val.homeScore > val.awayScore
              ? acc + 1
              : acc
            : val.homeScore < val.awayScore
            ? acc + 1
            : acc;
        }, 0);
        const lost = matches.reduce((acc, val) => {
          return val.homeTeamId === team.teamId
            ? val.homeScore < val.awayScore
              ? acc + 1
              : acc
            : val.homeScore > val.awayScore
            ? acc + 1
            : acc;
        }, 0);
        return (
          <TeamSection key={team.teamId} accent={index === 0}>
            <TeamRow>
              <SpriteIcon item={team} height={22} />
              <TeamName left>{team.teamName}</TeamName>
              <StatDiv>{`won ${won}`}</StatDiv>
              <StatDiv>{`lost ${lost}`}</StatDiv>
            </TeamRow>
          </TeamSection>
        );
      })}
    </Container>
  );
};

export default CommentaryHeadToHeadRecord;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 0 auto;
  @media (${(props) => props.theme.device.tablet}) {
    width: 70%;
  }
`;

const TeamSection = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px 5px;
  align-items: center;
  min-height: 60px;
`;

const TeamRow = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  align-items: center;
  min-height: 60px;
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "flex-start" : "flex-end")};
  margin-left: 20px;
  padding: 5px;
  font-size: 20px;
`;

const StatDiv = styled.div`
  display: flex;
  width: 80px;
  text-transform: uppercase;
  font-size: 20px;
  margin: 10px;
  justify-content: center;
  text-align: center;
`;

import React from "react";
import styled from "styled-components";

import SpriteIcon from "./common/SpriteIcon";
import PanelRow from "./common/PanelRow";

const TeamsHeadToHead = ({ teams, historicalMatches }) => {
  const matches = historicalMatches
    .sort((a, b) => b.matchId - a.matchId)
    .filter(
      (m) =>
        teams.map((t) => t.teamId).includes(m.homeTeamId) &&
        teams.map((t) => t.teamId).includes(m.awayTeamId)
    );

  return (
    <Container>
      <Header>
        <HeaderText>Record</HeaderText>
      </Header>
      <TeamsSection>
        {teams.map((team) => {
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
            <TeamSection key={team.teamId}>
              <TeamRow>
                <SpriteIcon item={team} height={16} />
                <TeamName left>{team.teamName}</TeamName>
                <StatDiv>{`won ${won}`}</StatDiv>
                <StatDiv>{`lost ${lost}`}</StatDiv>
              </TeamRow>
            </TeamSection>
          );
        })}
      </TeamsSection>
      {matches.length > 0 && (
        <Header>
          <HeaderText>matches</HeaderText>
        </Header>
      )}

      <MatchesSection>
        {matches.map((match, index) => {
          return (
            <PanelRow accent={index % 2 === 0} key={match.matchId}>
              <TimeText>{`${new Date(match.date).toLocaleString("en-GB", {
                year: "numeric",
              })}`}</TimeText>
              <LeftSide>
                <SpriteIcon
                  item={teams.find((t) => t.teamId === match.homeTeamId)}
                  height={16}
                />
                <TeamName left>{match.homeTeam}</TeamName>
              </LeftSide>
              <MiddleDiv>
                <ScoreDiv>{match.homeScore}</ScoreDiv>
                <CenterScoreDiv>
                  <ScoreDiv>-</ScoreDiv>
                </CenterScoreDiv>
                <ScoreDiv>{match.awayScore}</ScoreDiv>
              </MiddleDiv>
              <RightSide>
                <TeamName>{match.awayTeam}</TeamName>
                <SpriteIcon
                  item={teams.find((t) => t.teamId === match.awayTeamId)}
                  height={16}
                />
              </RightSide>

              <MetaButtonExternalLink href={`${match.dataURL}`} target="_blank">
                <SpriteIcon iconName="IKFLogo" height={18} />
                <ButtonText>IKF</ButtonText>
              </MetaButtonExternalLink>
            </PanelRow>
          );
        })}
      </MatchesSection>
    </Container>
  );
};

export default TeamsHeadToHead;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 700px;
  border-radius: 3px;
  margin: auto;
  padding: 10px;
`;

const Header = styled.div`
  display: flex;
  width: 100%;
  justify-content: center;
  padding: 10px;
`;

const HeaderText = styled.div`
  display: flex;
  font-size: 18px;
  text-transform: uppercase;
`;

const MetaButtonExternalLink = styled.a`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px 5px 5px auto;
  padding-left: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

const MatchesSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const TeamSection = styled.div`
  display: flex;
  flex-direction: column;
`;

const TeamsSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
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

const LeftSide = styled.div`
  display: flex;
  width: 200px;
  align-items: center;
`;

const RightSide = styled.div`
  display: flex;
  width: 200px;
  align-items: center;
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "flex-start" : "flex-end")};
  margin-left: ${(props) => (props.left ? "auto" : "5px")};
  padding: 5px;
  font-size: 20px;
  margin-left: 5px;
`;

const MiddleDiv = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100px;
`;

const TimeText = styled.div`
  display: flex;
  margin-right: 10px;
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

const StatDiv = styled.div`
  display: flex;
  width: 120px;
  text-transform: uppercase;
  font-size: 20px;
`;

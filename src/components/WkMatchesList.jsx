import React from 'react';
import styled from 'styled-components';

import SpriteIcon from './common/SpriteIcon';
import MatchLinks from './MatchLinks';

const WkMatchesList = ({
  wkMatches,
  teams,
  showMatchLinks = true,
  accentIndex = 0,
}) => {
  return (
    <Container>
      {wkMatches.map((match, index) => {
        const homeTeam = teams.find((t) => t.teamId === match.homeTeamId);
        const awayTeam = teams.find((t) => t.teamId === match.awayTeamId);
        const showScore = match.homeScore + match.awayScore > 0;
        return (
          <MatchSection key={match.matchId} accent={index % 2 === accentIndex}>
            <MatchRow height={35}>
              <LeftSide>
                <LeftTeam>
                  <SpriteIcon item={homeTeam} height={16} />
                  <LeftTeamName left>{homeTeam.teamName}</LeftTeamName>
                </LeftTeam>
                {showScore && <ScoreToken>{match.homeScore}</ScoreToken>}
              </LeftSide>
              <RightSide>
                <RightTeam>
                  <RightTeamName>{awayTeam.teamName}</RightTeamName>
                  <SpriteIcon item={awayTeam} height={16} />
                </RightTeam>
                {showScore && <ScoreToken>{match.awayScore}</ScoreToken>}
              </RightSide>
            </MatchRow>
            {showMatchLinks && (
              <MatchLinksWrapper>
                <MatchDate>{match.matchDateShort}</MatchDate>
                <MatchLinks match={match} flexType="row" />
              </MatchLinksWrapper>
            )}
          </MatchSection>
        );
      })}
    </Container>
  );
};

export default WkMatchesList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const MatchDate = styled.div`
  display: flex;
  margin: 5px 10px;
  font-size: 14px;
`;

const MatchSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: ${(props) =>
    props.accent ? props.theme.colours.rowBackgroundAccent : null};
  @media (${(props) => props.theme.device.mobileL}) {
    flex-direction: row;
  }
`;

const MatchRow = styled.div`
  display: flex;
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  flex-grow: 1;
  padding: 5px 15px;
  align-items: center;
  min-height: 60px;
  justify-content: center;
  flex-direction: column;
  @media (${(props) => props.theme.device.mobileL}) {
    flex-direction: row;
    width: auto;
  }
`;

const LeftSide = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  width: 100%;
  justify-content: space-between;
  @media (${(props) => props.theme.device.mobileL}) {
    width: auto;
  }
`;

const RightSide = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  flex-direction: row;
  justify-content: space-between;
  width: 100%;
  @media (${(props) => props.theme.device.mobileL}) {
    flex-direction: row-reverse;
    width: auto;
  }
`;

const LeftTeam = styled.div`
  display: flex;
  align-items: center;
  flex-direction: row;
  justify-content: flex-start;
  padding: 0 5px;
  width: 100%;
  @media (${(props) => props.theme.device.mobileL}) {
    flex-direction: row;
  }
`;

const RightTeam = styled.div`
  display: flex;
  flex-direction: row-reverse;
  padding: 0 5px;
  align-items: center;
  justify-content: flex-end;
  width: 100%;
  @media (${(props) => props.theme.device.mobileL}) {
    flex-direction: row;
    justify-content: flex-end;
  }
`;

const LeftTeamName = styled.span`
  display: inline-block;
  padding: 0 5px;
  text-wrap: nowrap;
  ${'' /* width: 100%; */}
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
`;

const RightTeamName = styled.span`
  display: inline-block;
  padding: 0 5px;
  text-wrap: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
`;

const MatchLinksWrapper = styled.div`
  display: flex;
  margin: 0 auto;
  align-items: center;
  @media (${(props) => props.theme.device.mobileL}) {
    margin: 0;
  }
`;

const ScoreToken = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2px;
  margin-right: 5px;
  margin-left: 5px;
  justify-content: center;
  align-items: center;
  position: relative;
  width: 70px;
`;

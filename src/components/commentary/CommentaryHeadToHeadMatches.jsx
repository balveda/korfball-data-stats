import React from "react";

import styled from "styled-components";

import SpriteIcon from "../common/SpriteIcon";

const CommentaryHeadToHeadMatches = ({ teams, headToHeadMatches }) => {
  const matches = headToHeadMatches.sort((a, b) => b.matchId - a.matchId);

  return (
    <Container>
      {matches.map((match, index) => {
        return (
          <Row accent={index % 2 === 0} key={match.matchId}>
            <TimeText>{`${new Date(match.date).toLocaleString("en-GB", {
              year: "numeric",
            })}`}</TimeText>
            <MatchWrapper
              href={`/commentary-match/${match.matchId}`}
              target="_blank"
            >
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
            </MatchWrapper>
            <MetaButtonExternalLink href={`${match.dataURL}`} target="_blank">
              <SpriteIcon iconName="IKFLogo" height={18} />
              <ButtonText>IKF</ButtonText>
            </MetaButtonExternalLink>
          </Row>
        );
      })}
    </Container>
  );
};

export default CommentaryHeadToHeadMatches;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 3px;
  margin: 0 auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const MatchWrapper = styled.a`
  display: flex;
  width: 100%;
  text-decoration: none;
  align-items: center;
  color: ${(props) => props.theme.colours.mainColour};
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
    width: 100%;
  }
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
  margin: 5px auto;
  padding-left: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    margin: 5px 5px 5px auto;
  }
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

const Row = styled.div`
  display: flex;
  flex-direction: column;
  background-color: ${(props) =>
    props.accent ? props.theme.colours.rowBackground : null};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px 5px;
  align-items: center;
  min-height: 60px;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const LeftSide = styled.div`
  display: flex;
  width: 36%;
  align-items: center;
`;

const RightSide = styled.div`
  display: flex;
  width: 36%;
  align-items: center;
  margin-right: 10px;
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "flex-start" : "flex-end")};
  margin-left: ${(props) => (props.left ? "auto" : "5px")};
  padding: 5px;
  margin-left: 5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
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
  width: 100%;
  justify-content: center;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
    width: auto;
  }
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

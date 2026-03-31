import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";

import SpriteIcon from "./common/SpriteIcon";

const TagMatchesList = ({ tagMatches, teams }) => {
  if (!tagMatches) return null;
  return (
    <Container>
      {tagMatches.map((match) => {
        return (
          <MatchRow key={match.tagMatchId}>
            <LeftSide>
              <SpriteIcon
                item={teams.find((t) => t.teamId === match.homeTeamId)}
                height={16}
              />
              <TeamName left>{match.homeTeam}</TeamName>
              <ScoreDiv>{match.homeScore}</ScoreDiv>
            </LeftSide>
            <RightSide>
              <ScoreDiv left>{match.awayScore}</ScoreDiv>
              <TeamName>{match.awayTeam}</TeamName>
              <SpriteIcon
                item={teams.find((t) => t.teamId === match.awayTeamId)}
                height={16}
              />
            </RightSide>
            <MetaButtonLink to={`/match-view/${match.tagMatchId}?tags=referee`}>
              <ButtonText>View match</ButtonText>
              <IconWrapper size={25}>
                <PlayIcon />
              </IconWrapper>
            </MetaButtonLink>
          </MatchRow>
        );
      })}
    </Container>
  );
};

export default TagMatchesList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: auto;
  width: 100%;
  font-size: 14px;
  margin-bottom: 20px;
  padding-bottom: 10px;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
`;

const MetaButtonLink = styled(Link)`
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
  margin: 5px 5px 5px 10px; ;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

const MatchRow = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  align-items: center;
`;

const IconWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  padding: 3px;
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
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "left" : "right")};
  margin-right: ${(props) => (props.left ? "" : "5px")};
  padding-left: 5px;
  margin-left: 5px;
`;

const ScoreDiv = styled.div`
  width: 10px;
  text-align: ${(props) => (props.left ? "left" : "right")};
  margin: 5px;
`;

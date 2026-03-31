import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";
import { Info as InfoIcon } from "@styled-icons/material/Info";

import MenuContainer from "./common/MenuContainer";
import SpriteIcon from "./common/SpriteIcon";

const TeamCompetitionMatches = ({ matches, competition, teams }) => {
  if (!competition || matches.length === 0) return null;
  return (
    <Container>
      <TableContainer>
        <TableHeader
          showBorderBottom={false}
          colour={competition.colour}
          textColour={competition.textColour}
        >
          <SpriteIcon item={competition} height={16} />
          <MenuText>{competition.competitionTitle}</MenuText>
        </TableHeader>
        {matches.map((match, index) => {
          const homeTeam = teams.find((t) => t.wkTeamId === match.wkHomeTeamId);
          const awayTeam = teams.find((t) => t.wkTeamId === match.wkAwayTeamId);
          return (
            <MatchRow key={match.matchId} height={35} stripe={index % 2 === 0}>
              <LeftSide>
                <SpriteIcon item={homeTeam} height={16} />
                <TeamName left>{homeTeam.teamName}</TeamName>
              </LeftSide>
              v
              <RightSide>
                <TeamName>{awayTeam.teamName}</TeamName>
                <SpriteIcon item={awayTeam} height={16} />
              </RightSide>
              <IconWrapper>
                <InfoIcon />
              </IconWrapper>
              <Link
                to={`/match-view/${match.matchId}`}
                style={{ textDecoration: "none" }}
              >
                <MetaButton>
                  <ButtonText>Match</ButtonText>
                  <IconWrapper active={true} clickable size={20}>
                    <PlayIcon />
                  </IconWrapper>
                </MetaButton>
              </Link>
            </MatchRow>
          );
        })}
      </TableContainer>
    </Container>
  );
};

export default TeamCompetitionMatches;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto 10px auto;
  width: 100%;
  font-size: 14px;
`;

const TableHeader = styled(MenuContainer)`
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  padding: 5px;
  border-radius: 0;
`;

const TableContainer = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: auto;
  margin-right: auto;
  width: 100%;
`;

const MenuText = styled.div`
  display: flex;
  margin-right: 5px;
  margin-left: 5px;
`;

const MetaButton = styled.div`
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
  margin: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
`;

const IconWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  cursor: pointer;
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  padding: 3px;
`;

const MatchRow = styled.div`
  display: flex;
  align-items: center;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding-left: 5px;
  min-height: 40px;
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
  margin-right: auto;
`;

const TeamName = styled.div`
  width: 200px;
  text-align: ${(props) => (props.left ? "left" : "right")};
  margin-right: ${(props) => (props.left ? "" : "5px")};
  padding-left: 5px;
  margin-left: 5px;
`;

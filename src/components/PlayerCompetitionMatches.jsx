import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";
import { Info as InfoIcon } from "@styled-icons/material/Info";

import MenuContainer from "./common/MenuContainer";

import SpriteIcon from "./common/SpriteIcon";

const PlayerCompetitionMatches = ({ matches, competition, teams, player }) => {
  if (!competition || matches.length === 0) return null;

  return (
    <Container>
      <TableContainer>
        <TableHeader
          showBorderBottom={false}
          colour={competition.colour}
          textColour={competition.textColour}
        >
          <SpriteIcon item={competition} height={30} />
          <MenuText>{competition.competitionTitle}</MenuText>
        </TableHeader>
        {matches.map((match, index) => {
          const playerTeamId = player.wkCloneTeamIds.includes(
            match.wkHomeTeamId
          )
            ? match.wkHomeTeamId
            : match.wkAwayTeamId;
          const oppositionTeamId = player.wkCloneTeamIds.includes(
            match.wkAwayTeamId
          )
            ? match.wkHomeTeamId
            : match.wkAwayTeamId;
          const playerTeam = teams.find((t) => t.wkTeamId === playerTeamId);
          const oppositionTeam = teams.find(
            (t) => t.wkTeamId === oppositionTeamId
          );
          return (
            <MatchRow
              key={match.matchId}
              height={35}
              accent={index % 2 === 0}
              data-test-id="playerMatch"
            >
              <TeamsSection>
                <LeftSide>
                  <SpriteIcon item={playerTeam} height={16} />
                  <TeamName left>{playerTeam.teamName}</TeamName>
                </LeftSide>
                v
                <RightSide>
                  <TeamName>{oppositionTeam.teamName}</TeamName>
                  <SpriteIcon item={oppositionTeam} height={16} />
                </RightSide>
              </TeamsSection>
              <ButtonsSection>
                <Link
                  to={`/match-statistics/${match.matchId}`}
                  style={{ textDecoration: "none" }}
                >
                  <MetaButton>
                    <ButtonText>Stats</ButtonText>
                    <IconWrapper size={20} clickable>
                      <InfoIcon />
                    </IconWrapper>
                  </MetaButton>
                </Link>
                <Link
                  to={`/match-view/${match.matchId}`}
                  style={{ textDecoration: "none" }}
                >
                  <MetaButton>
                    <ButtonText>Match</ButtonText>
                    <IconWrapper active={true} size={20} clikable>
                      <PlayIcon />
                    </IconWrapper>
                  </MetaButton>
                </Link>
              </ButtonsSection>
            </MatchRow>
          );
        })}
      </TableContainer>
    </Container>
  );
};

export default PlayerCompetitionMatches;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 10px auto 10px auto;
  width: 100%;
  font-size: 14px;
`;

const TableHeader = styled(MenuContainer)`
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  padding: 5px;
  border-radius: 0;
`;

const TeamsSection = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px;
  justify-content: center;
  align-items: center;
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

const ButtonsSection = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px;
  @media (${(props) => props.theme.device.laptop}) {
    justify-content: flex-end;
    width: 40%;
  }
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
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  padding: 3px;
  color: ${(props) => props.theme.colours.mainColour};
`;

const MatchRow = styled.div`
  display: flex;
  flex-direction: row;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  min-height: 40px;
  @media (${(props) => props.theme.device.laptop}) {
    flex-direction: row;
  }
`;

const LeftSide = styled.div`
  display: flex;
  width: 50%;
  align-items: center;
`;

const RightSide = styled.div`
  display: flex;
  width: 50%;
  align-items: center;
`;

const TeamName = styled.div`
  width: 100%;
  text-align: ${(props) => (props.left ? "left" : "right")};
  margin-right: ${(props) => (props.left ? "" : "5px")};
  margin-left: ${(props) => (props.left ? "5px" : "")};
  padding-left: 5px;
`;

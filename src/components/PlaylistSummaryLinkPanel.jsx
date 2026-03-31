import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";

import { getUpdatedTeams } from "../utils/teamsFunctions";
import { teamsStatTypeObjects } from "../data/statTypeObjects";

import SpriteIcon from "./common/SpriteIcon";
import IconWrapper from "./common/IconWrapper";
import PanelRow from "./common/PanelRow";

const PlaylistLink = ({ statTypeObject, team, text, match }) => {
  const playlistLink = statTypeObject.link.getPlaylistLink({ match, team });
  const statValue = team[statTypeObject.statType];
  return (
    <ButtonLink
      active={statValue ? "true" : null}
      to={statValue ? playlistLink : null}
    >
      <IconWrapper size={24}>
        <PlayIcon />
      </IconWrapper>
      {team ? (
        <ButtonTeamWrapper>
          <SpriteIcon item={team} height={16} />
          <TeamName>{team.teamNameShort}</TeamName>
        </ButtonTeamWrapper>
      ) : (
        <ButtonText>All</ButtonText>
      )}
      <ButtonText>{text}</ButtonText>
    </ButtonLink>
  );
};

const PlaylistSummaryLinkPanel = ({ teams, actions, match }) => {
  if (!teams || !teams.length) return null;
  if (actions) {
    getUpdatedTeams({ teams, actions });
  }
  return (
    <Container>
      <PanelRow borderBottom accent>
        <InnerDivision>
          <StatValue>
            <TeamWrapper>
              <SpriteIcon item={teams[0]} height={16} />
              <TeamName>{teams[0].teamName}</TeamName>
            </TeamWrapper>
          </StatValue>
          <StatLabel />
          <StatValue>
            <TeamWrapper right>
              <SpriteIcon item={teams[1]} height={16} />
              <TeamName>{teams[1].teamName}</TeamName>
            </TeamWrapper>
          </StatValue>
        </InnerDivision>
      </PanelRow>
      {teamsStatTypeObjects.map((statTypeObject, index) => {
        const statType = statTypeObject.statType;
        if (
          statTypeObject.display.check({ team: teams[0] }) ||
          statTypeObject.display.check({ team: teams[1] })
        ) {
          return (
            <Row
              accent={index % 2 === 0}
              key={`Scoreboard${statType}`}
              shouldHover
            >
              {statTypeObject.linkToPlaylist && (
                <PlaylistLink
                  team={teams[0]}
                  text={statTypeObject.playlistLabel}
                  statTypeObject={statTypeObject}
                  match={match}
                />
              )}
              <InnerDivision>
                <StatValue right>
                  {statTypeObject.display.check({ team: teams[0] })
                    ? statTypeObject.format(teams[0][statType])
                    : null}
                </StatValue>
                <StatLabel>{statTypeObject.statLabel}</StatLabel>
                <StatValue>
                  {statTypeObject.display.check({ team: teams[1] })
                    ? statTypeObject.format(teams[1][statType])
                    : null}
                </StatValue>
              </InnerDivision>
              {statTypeObject.linkToPlaylist && (
                <>
                  <PlaylistLink
                    team={teams[1]}
                    text={statTypeObject.playlistLabel}
                    statTypeObject={statTypeObject}
                    match={match}
                  />
                </>
              )}
            </Row>
          );
        } else {
          return null;
        }
      })}
    </Container>
  );
};

export default PlaylistSummaryLinkPanel;

const Row = styled(PanelRow)`
  display: flex;
  width: 100%;
  padding: 10px 15px 10px 5px;
  align-items: center;
  min-height: 50px;
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 16px;
  align-items: center;
  width: 100%;
  background-color: ${(props) => props.theme.colours.whiteOpacity5};
`;

const InnerDivision = styled.div`
  display: flex;
  max-width: 400px;
  width: 100%;
  align-items: center;
  margin: auto;
`;

const StatLabel = styled.div`
  display: flex;
  width: 200px;
  justify-content: center;
  margin: 0px auto;
`;

const ButtonText = styled.div`
  display: none;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  flex-shrink: 0;
  @media (min-width: 800px) {
    display: flex;
  }
`;

const ButtonLink = styled(Link)`
  display: flex;
  flex-direction: row;
  text-decoration: none;
  opacity: ${(props) => (props.active ? 0.9 : 0.6)};
  &:hover {
    opacity: ${(props) => (props.active ? 1 : 0.6)};
    border: ${(props) =>
      props.active ? `1px solid ${props.theme.colours.whiteOpacity40}` : null};
  }
  border: 1px solid
    ${(props) =>
      props.active
        ? props.theme.colours.whiteOpacity20
        : props.theme.colours.whiteOpacity60};
  border-radius: 7px;
  color: ${(props) => props.theme.colours.whiteOpacity80};
  align-items: center;
  padding-right: 5px;
  font-size: 12px;
  cursor: ${(props) => (props.active ? "pointer" : "default")};
`;

const StatValue = styled.div`
  display: flex;
  flex-direction: column;
  margin: ${(props) => (props.right ? `0 0 0 auto` : "0 auto 0 0")};
`;

const TeamWrapper = styled.div`
  display: flex;
  flex-direction: ${(props) => (props.right ? "row-reverse" : "row")};
  width: 100%;
  justify-content: flex-end;
  align-items: center;
`;

const ButtonTeamWrapper = styled.div`
  display: none;
  align-items: center;
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
  }
`;

const TeamName = styled.span`
  margin: 5px;
  white-space: nowrap;
`;

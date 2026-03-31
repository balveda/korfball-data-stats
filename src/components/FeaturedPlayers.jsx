import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { OndemandVideo as PlaylistIcon } from "@styled-icons/material/OndemandVideo";

import ListSelector from "../components/common/ListSelector";
import IconWrapper from "./common/IconWrapper";
import SpriteIcon from "./common/SpriteIcon";

import useFetch from "hooks/useFetch";

import { playerBasicStatTypeObjects } from "../data/statTypeObjects";

const FeaturedPlayers = ({ players, teams }) => {
  const [uniquePlayers, setUniquePlayers] = useState();
  const { response } = useFetch("/api/players/allUniquePlayers");
  useEffect(() => {
    if (response && !uniquePlayers) {
      setUniquePlayers(response.allPlayers);
    }
  }, [response, uniquePlayers]);

  const handlePlayerChange = () => {};

  return (
    <Container>
      <SectionHeader>
        <SectionTitleText>Featured players</SectionTitleText>
        {uniquePlayers && (
          <ListSelectorWrapper>
            <ListSelector
              items={uniquePlayers}
              itemKey="uniquePlayerId"
              valueKey="playerName"
              width={350}
              placeholder="Search for player"
              onChange={handlePlayerChange}
              teams={teams}
            />
          </ListSelectorWrapper>
        )}
      </SectionHeader>
      <PlayersTable>
        <PlayerTableHeader>
          <PlayerName />
          <PlayerRowRight>
            {playerBasicStatTypeObjects
              .filter((s) => !s.showFullStats)
              .map((statTypeObject) => {
                return (
                  <StatDiv key={statTypeObject.statType}>
                    <StatLabel>{statTypeObject.statLabel}</StatLabel>
                  </StatDiv>
                );
              })}
          </PlayerRowRight>
          <PlaylistSection>Playlists</PlaylistSection>
        </PlayerTableHeader>
        {[...players].map((player, index) => {
          return (
            <PlayerRow
              key={player.uniquePlayerId}
              accent={index % 2 === 0}
              data-test-id="playerData"
            >
              {player.wkCloneTeamIds.map((wkTeamId) => {
                const team = teams.find((t) => t.wkTeamId === wkTeamId);
                return (
                  <LogoWrapper
                    width={20}
                    key={`${player.playerId}-${wkTeamId}`}
                    noLeftMargin={index > 0}
                  >
                    <SpriteIcon item={team} height={20} />
                  </LogoWrapper>
                );
              })}
              <PlayerName
                to={`/player/${player.playerUrl}`}
                style={{ textDecoration: "none" }}
              >
                {player.playerName}
              </PlayerName>
              <PlayerRowRight>
                {playerBasicStatTypeObjects
                  .filter((s) => !s.showFullStats)
                  .map((statTypeObject) => {
                    return (
                      <StatDiv key={`statValue${statTypeObject.statType}`}>
                        <StatValue data-test-id={statTypeObject.statType}>
                          {statTypeObject.format(
                            player[statTypeObject.valueField]
                          )}
                        </StatValue>
                      </StatDiv>
                    );
                  })}
              </PlayerRowRight>
              <PlaylistSection>
                {player.totalShots > 0 && (
                  <Link
                    to={`/playlist?playerName=${player.playerUrl}&playlist=shots&domain=player`}
                    style={{ textDecoration: "none" }}
                  >
                    <MetaButton active>
                      <ButtonText>Shots</ButtonText>
                      <IconWrapper size={30}>
                        <PlaylistIcon />
                      </IconWrapper>
                    </MetaButton>
                  </Link>
                )}
                {player.totalGoals > 0 && (
                  <Link
                    to={`/playlist?playerName=${player.playerUrl}&playlist=goals&domain=player`}
                    style={{ textDecoration: "none" }}
                  >
                    <MetaButton active>
                      <ButtonText>Goals</ButtonText>
                      <IconWrapper size={30}>
                        <PlaylistIcon />
                      </IconWrapper>
                    </MetaButton>
                  </Link>
                )}
              </PlaylistSection>
            </PlayerRow>
          );
        })}
      </PlayersTable>
    </Container>
  );
};

export default FeaturedPlayers;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  padding: 0 10px;
  width: 100%;
  min-height: 100px;
`;

const SectionHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
`;
const SectionTitleText = styled.div`
  display: flex;
`;

const ListSelectorWrapper = styled.div`
  display: flex;
  margin-left: auto;
`;

const StatDiv = styled.div`
  display: none;
  flex-direction: row;
  width: 50px;
  align-items: center;
  justify-items: right;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  padding-right: ${(props) => (props.clickable ? "0px" : "14px")};
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
  }
`;

const StatValue = styled.div`
  display: flex;
  flex-direction: column;
  width: 50px;
  text-align: right;
`;

const PlaylistSection = styled.div`
  display: none;
  width: 200px;
  align-items: center;
  justify-content: center;
  @media (min-width: 768px) {
    display: flex;
  }
`;

const StatLabel = styled.div`
  display: flex;
  flex-direction: column;
  width: 70px;
  text-align: right;
`;

const PlayersTable = styled.div`
  display: flex;
  flex-direction: column;
  margin: 5px auto 5px auto;
  width: 100%;
`;

const PlayerRow = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
  align-items: center;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
`;

const PlayerTableHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  color: white;
  background-color: ${(props) => props.theme.colours.navbarBackground};
  padding: 5px;
  font-size: 14px;
`;

const PlayerName = styled(Link)`
  display: flex;
  align-items: center;
  margin-right: auto;
  text-decoration: none;
  outline: none;
  color: ${(props) => props.theme.colours.mainColour};
`;

const PlayerRowRight = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const LogoWrapper = styled.div`
  display: flex;
  ${
    "" /* height: ${(props) => props.width}px;
  width: ${(props) => props.width}px; */
  }
  margin: 5px;
  ${"" /* margin-left: ${(props) => (props.noLeftMargin ? 0 : "10px")}; */}
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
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
  outline: none;
  text-decoration: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  outline: none;
`;

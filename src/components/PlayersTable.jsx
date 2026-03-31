import React, { useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import { ExpandMore as SortUpIcon } from "@styled-icons/material/ExpandMore";
import { ExpandLess as SortDownIcon } from "@styled-icons/material/ExpandLess";
import { OndemandVideo as PlaylistIcon } from "@styled-icons/material/OndemandVideo";

import { playerBasicStatTypeObjects } from "../data/statTypeObjects";

import IconWrapper from "./common/IconWrapper";
import SpriteIcon from "./common/SpriteIcon";

const PlayersTable = ({
  players,
  initialNumberOfPlayers = 20,
  hidePlaylistLinks = false,
  showFullStats = false,
  filterWkTeamIds,
  teams,
}) => {
  const [numberOfPlayersToShow, setNumberOfPlayersToShow] = useState(
    initialNumberOfPlayers
  );
  const [sortObject, setSortObject] = useState({
    sortField: "totalGoals",
    sortDirection: "down",
  });

  const handleSortClicked = (sortFieldClicked) => {
    setSortObject({
      sortField: sortFieldClicked,
      sortDirection:
        sortFieldClicked === sortObject.sortField
          ? sortObject.sortDirection === "up"
            ? "down"
            : "up"
          : sortObject.sortDirection,
    });
  };

  const handleShowMorePlayers = () => {
    if (numberOfPlayersToShow > initialNumberOfPlayers) {
      setNumberOfPlayersToShow(9999999);
    } else {
      setNumberOfPlayersToShow(numberOfPlayersToShow + initialNumberOfPlayers);
    }
  };

  const { sortField, sortDirection } = sortObject;

  if (filterWkTeamIds) {
    players.map((player) => {
      player.wkCloneTeamIds = player.wkCloneTeamIds.filter((wkTeamId) =>
        filterWkTeamIds.includes(wkTeamId)
      );
      return player;
    });
  }

  return (
    <Container>
      <PlayerTableHeader>
        <PlayerName />
        <PlayerRowRight>
          {playerBasicStatTypeObjects
            .filter((s) => (showFullStats ? true : !s.showFullStats))
            .map((statTypeObject) => {
              return (
                <StatDiv
                  key={statTypeObject.statType}
                  onClick={() => handleSortClicked(statTypeObject.valueField)}
                  clickable
                  sorted={sortField === statTypeObject.statType}
                >
                  <StatLabel>{statTypeObject.statLabel}</StatLabel>
                  <SortIconWrapper size={22}>
                    {sortField === statTypeObject.valueField &&
                      sortDirection === "down" && <SortUpIcon />}
                    {sortField === statTypeObject.valueField &&
                      sortDirection === "up" && <SortDownIcon />}
                  </SortIconWrapper>
                </StatDiv>
              );
            })}
        </PlayerRowRight>
        {!hidePlaylistLinks && <PlaylistSection>Playlists</PlaylistSection>}
      </PlayerTableHeader>
      {[...players]
        .sort((a, b) =>
          sortDirection === "up"
            ? a[sortField] > b[sortField]
              ? 1
              : -1
            : a[sortField] > b[sortField]
            ? -1
            : 1
        )
        .slice(0, numberOfPlayersToShow)
        .map((player, index) => {
          return (
            <PlayerRow
              key={player.uniquePlayerId}
              accent={index % 2 === 0}
              data-test-id="playerData"
            >
              {player.wkCloneTeamIds.map((wkTeamId, logoIndex) => {
                const team = teams.find((t) => t.wkTeamId === wkTeamId);
                return (
                  <LogoWrapper
                    key={`${player.playerId}-${wkTeamId}`}
                    noLeftMargin={logoIndex > 0}
                  >
                    <SpriteIcon item={team} height={18} />
                  </LogoWrapper>
                );
              })}
              <PlayerName to={`/player/${player.playerUrl}`}>
                {player.playerName}
              </PlayerName>
              <PlayerRowRight>
                {playerBasicStatTypeObjects
                  .filter((s) => (showFullStats ? true : !s.showFullStats))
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
              {!hidePlaylistLinks && (
                <PlaylistSection>
                  {player.totalShots > 0 && (
                    <Link
                      to={`/playlist?playerName=${player.playerUrl}&playlist=shots&domain=player`}
                      style={{ textDecoration: "none" }}
                    >
                      <MetaButton>
                        <ButtonText>Shots</ButtonText>
                        <IconWrapper size={26} clickable>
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
                      <MetaButton>
                        <ButtonText>Goals</ButtonText>
                        <IconWrapper size={26} clickable>
                          <PlaylistIcon />
                        </IconWrapper>
                      </MetaButton>
                    </Link>
                  )}
                </PlaylistSection>
              )}
            </PlayerRow>
          );
        })}
      {numberOfPlayersToShow < players.length && (
        <PlayerRow>
          <ShowMoreWrapper onClick={() => handleShowMorePlayers()}>
            <ShowMoreText>
              {numberOfPlayersToShow > initialNumberOfPlayers
                ? "show all"
                : "show more"}
            </ShowMoreText>
            <IconWrapper size={22} clickable>
              <MoreIcon />
            </IconWrapper>
          </ShowMoreWrapper>
        </PlayerRow>
      )}
    </Container>
  );
};

export default PlayersTable;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
  min-height: 100px;
  margin: 0 auto 5px auto;
  width: 100%;
  background-color: ${(props) => props.theme.colours.buttonBackground};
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

const SortIconWrapper = styled.svg`
  display: flex;
  flex-direction: row;
  width: 24px;
  height: 24px;
  padding: 2px;
  cursor: pointer;
  align-items: center;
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

const PlayerRow = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
  align-items: center;
  min-height: 52px;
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

const ShowMoreWrapper = styled.div`
  display: flex;
  align-items: center;
  padding: 5px;
  min-height: 40px;
  margin: 0 auto;
  justify-content: center;
  cursor: pointer;
`;

const ShowMoreText = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
`;

const PlayerRowRight = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const LogoWrapper = styled.div`
  display: flex;
  height: ${(props) => props.width}px;
  width: ${(props) => props.width}px;
  margin: 10px;
  margin-left: ${(props) => (props.noLeftMargin ? 0 : "10px")};
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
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

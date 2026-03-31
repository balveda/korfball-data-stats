import React, { useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";

import IconWrapper from "./common/IconWrapper";
import SpriteIcon from "./common/SpriteIcon";
import PanelRow from "./common/PanelRow";

const PlayersLinkTable = ({ players, teams, match }) => {
  const [numberOfPlayersToShow, setNumberOfPlayersToShow] = useState(10);

  const handleShowMorePlayers = () => {
    setNumberOfPlayersToShow(numberOfPlayersToShow + 15);
  };

  return (
    <Container>
      <PlayersTable>
        <PlayerTableHeader>
          <PlayerName />
          <PlayerRowRight>
            <StatDiv>Shots</StatDiv>
            <PlaylistIconWrapper />
            <StatDiv>Goals</StatDiv>
            <PlaylistIconWrapper />
          </PlayerRowRight>
        </PlayerTableHeader>
        {[...players]
          .sort((a, b) => b.shots - a.shots)
          .sort((a, b) => b.goals - a.goals)
          .slice(0, numberOfPlayersToShow)
          .map((player, index) => {
            const team = teams.find((t) => t.wkTeamId === player.wkTeamId);
            return (
              <PlayerRow key={player.playerId} accent={index % 2 === 0}>
                <SpriteIcon item={team} height={20} />
                <ShirtNumber>{player.shirtNumber}</ShirtNumber>
                <PlayerName to={`/player/${player.playerUrl}`}>
                  {player.playerName}
                </PlayerName>
                <PlayerRowRight>
                  <StatDiv>{player.shots}</StatDiv>
                  <PlaylistIconWrapper
                    to={`/match-view/${match.matchId}?playerPlaylist=shots&playerId=${player.playerId}`}
                  >
                    {player.shots > 0 && <PlayIcon />}
                  </PlaylistIconWrapper>
                  <StatDiv>{player.goals}</StatDiv>
                </PlayerRowRight>
                <PlaylistIconWrapper
                  to={`/match-view/${match.matchId}?playerPlaylist=goals&playerId=${player.playerId}`}
                >
                  {player.goals > 0 && <PlayIcon />}
                </PlaylistIconWrapper>
              </PlayerRow>
            );
          })}
        {numberOfPlayersToShow < players.length && (
          <PlayerRow>
            <ShowMoreWrapper onClick={() => handleShowMorePlayers()}>
              <ShowMoreText>show more</ShowMoreText>
              <IconWrapper size={22}>
                <MoreIcon />
              </IconWrapper>
            </ShowMoreWrapper>
          </PlayerRow>
        )}
      </PlayersTable>
    </Container>
  );
};

export default PlayersLinkTable;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  color: white;
  padding: 0 20px;
  background-color: ${(props) => props.theme.colours.whiteOpacity5};
`;

const StatDiv = styled.div`
  display: flex;
  flex-direction: column;
  text-align: right;
  width: 50px;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  padding-right: ${(props) => (props.clickable ? "0px" : "14px")};
`;

const PlaylistIconWrapper = styled(Link)`
  display: flex;
  flex-direction: row;
  width: 24px;
  height: 24px;
  padding: 2px;
  cursor: pointer;
  align-items: center;
  opacity: 0.6;
  &:hover {
    opacity: 1;
  }
  color: ${(props) => props.theme.colours.whiteOpacity80};
`;

const PlayersTable = styled.div`
  display: flex;
  flex-direction: column;
  margin: 10px auto 5px auto;
  width: 100%;
`;

const PlayerRow = styled(PanelRow)`
  display: flex;
  width: 100%;
  padding: 10px;
  align-items: center;
`;

const PlayerTableHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  color: white;
  padding: 5px;
  border-radius: 0;
  font-size: 14px;
`;

const PlayerName = styled(Link)`
  display: flex;
  align-items: center;
  margin-right: auto;
  margin-left: 5px;
  text-decoration: none;
  outline: none;
  color: ${(props) => props.theme.colours.mainColour};
`;

const ShirtNumber = styled.div`
  display: flex;
  width: 26px;
  margin-left: 10px;
  text-align: right;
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

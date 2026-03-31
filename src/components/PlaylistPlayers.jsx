import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import SpriteIcon from "./common/SpriteIcon";
import CustomIcon from "./common/CustomIcon";

import { getAttackInformation } from "../utils/getAttackInformation";

const PlayerInformation = ({ divisionPlayer, attackActions, team }) => {
  return (
    <Player>
      <SpriteIcon item={team} height={14} />
      <PlayerNumber>{divisionPlayer.shirtInteger}</PlayerNumber>
      <PlayerName to={`/player/${divisionPlayer.playerUrl}`}>
        {divisionPlayer.playerName}
      </PlayerName>
      {attackActions
        .filter((a) => a.shot && a.shootingPlayerId === divisionPlayer.playerId)
        .map((attackAction) => {
          return attackAction.goal ? (
            <CustomIcon
              key={`goal-${attackAction.actionId}`}
              iconType="ball"
              size={15}
              fill="#fff"
              stroke="#000"
            />
          ) : (
            <CustomIcon
              key={`shot-${attackAction.actionId}`}
              iconType={attackAction.actionType}
              size={15}
              fill="#fff"
              stroke="#000"
            />
          );
        })}
      {attackActions.find(
        (a) => a.shot && a.assistPlayerId === divisionPlayer.playerId
      ) && <PlayerBadge>A</PlayerBadge>}
    </Player>
  );
};

const PlaylistPlayers = ({
  team,
  teams,
  allActions,
  currentMatch,
  currentAction,
  playlistObject,
  players,
  showInColumn,
}) => {
  const attackInformation =
    playlistObject.type === "attacks" && currentAction
      ? getAttackInformation({ currentAction, actions: allActions })
      : null;
  const divisionPlayers =
    players && currentAction
      ? players
          .filter((p) => {
            return attackInformation
              ? attackInformation.attackDivisionPlayers.includes(
                  p.clonePlayerId
                )
              : currentAction.attackDivisionPlayers.includes(p.clonePlayerId);
          })
          .map((player) => {
            const playerLookUp = currentMatch.playerLookUp.find(
              (p) => p.wkPlayerId === player.clonePlayerId
            );
            if (playerLookUp) {
              player.playerId = playerLookUp.playerId;
            }

            return player;
          })
      : null;
  const attackActions =
    allActions && currentAction && playlistObject.type === "attacks"
      ? allActions.filter(
          (a) =>
            a.matchId === currentAction.matchId &&
            a.attackIndex === currentAction.startAttackIndex
        )
      : [currentAction];

  const actionTeam = team
    ? team
    : divisionPlayers && divisionPlayers.length
    ? teams.find((t) => t.wkTeamId === divisionPlayers[0].wkTeamId)
    : null;
  if (!(currentAction && divisionPlayers && divisionPlayers.length > 0))
    return null;
  return (
    <Container showInColumn={showInColumn}>
      <PlayerInformation
        team={actionTeam}
        divisionPlayer={divisionPlayers[0]}
        attackActions={attackActions}
      />
      <PlayerInformation
        team={actionTeam}
        divisionPlayer={divisionPlayers[2]}
        attackActions={attackActions}
      />
      <PlayerInformation
        team={actionTeam}
        divisionPlayer={divisionPlayers[1]}
        attackActions={attackActions}
      />
      <PlayerInformation
        team={actionTeam}
        divisionPlayer={divisionPlayers[3]}
        attackActions={attackActions}
      />
    </Container>
  );
};

export default PlaylistPlayers;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  ${"" /* height: 100%; */}
  font-size: 14px;
  width: 100%;
  @media (${(props) => props.theme.device.laptop}) {
    flex-direction: ${(props) => (props.showInColumn ? "column" : "row")};
  }
`;

const PlayerBadge = styled.div`
  display: flex;
  align-items: center;
  margin-left: 5px;
`;

const Player = styled.div`
  display: flex;
  background-color: ${(props) => props.theme.colours.blackOpacity40};
  padding: 5px;
  margin: 0 5px;
  align-items: center;
  flex: 1;
  flex-wrap: nowrap;
`;

const PlayerName = styled(Link)`
  display: flex;
  align-items: center;
  width: 100%;
  white-space: nowrap;
  cursor: pointer;
  text-decoration: none;
  color: ${(props) => props.theme.colours.mainColour};
`;

const PlayerNumber = styled.div`
  display: flex;
  align-items: center;
  padding: 0 5px;
  margin-left: 10px;
`;

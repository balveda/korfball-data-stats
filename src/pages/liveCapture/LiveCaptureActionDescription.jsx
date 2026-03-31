import React from "react";
import styled from "styled-components";

import CustomIcon from "../../components/common/CustomIcon";
import SpriteIcon from "components/common/SpriteIcon";

import {
  ActionCommentToken,
  ShotTypeToken,
  CardToken,
  WhistleTypeToken,
  StealToken,
  NewAttackToken,
  TimeOutToken,
  CoachToken,
} from "../../components/common/Tokens";

const PlayerToken = ({
  player: propsPlayer,
  logoHeight,
  players,
  action,
  match,
  teams,
}) => {
  let player;

  if (!propsPlayer) {
    const shootingPlayerWkPlayerId = match.playerLookUp.reduce((acc, val) => {
      return !acc && val.playerId === action.shootingPlayerId
        ? val.wkPlayerId
        : acc;
    }, null);
    player = players.find((p) => p.clonePlayerId === shootingPlayerWkPlayerId);
  } else {
    player = propsPlayer;
  }
  const team = teams.find(
    (t) => t.teamId === player.teamId || t.teamId === player.wkTeamId
  );
  return (
    <PlayerWrapper>
      <SpriteIcon item={team} height={logoHeight} />
      <PlayerName>{`${
        player.shirtNumber || player.shirtNumber === 0
          ? `${player.shirtNumber} `
          : ``
      }${player.playerName}`}</PlayerName>
    </PlayerWrapper>
  );
};

const LiveCaptureActionDescription = ({
  teams,
  players,
  action,
  match,
  accent,
}) => {
  const substitutionTeam = action.substitutionTeamId
    ? teams.find((t) => t.teamId === action.substitutionTeamId)
    : null;
  return (
    <ActionRow accent={accent} shouldHover={false}>
      <TokensWrapper>
        {!action.goal && ["shot"].includes(action.actionType) && (
          <WrappedCustomIcon
            iconType={action.goal ? "shot" : "missedShot"}
            size={15}
            fill={action.shotOutcome === "hit" ? "yellow" : "#fff"}
            stroke="#000"
          />
        )}
        {action.goal === 1 && (
          <WrappedCustomIcon
            iconType="ball"
            size={15}
            fill="#fff"
            stroke="#000"
          />
        )}
        {["shot", "substitution"].includes(action.actionType) && (
          <ActionTypeText>{action.actionType}</ActionTypeText>
        )}
        {action.whistleType && WhistleTypeToken({ action, teams })}
        {action.cardType && CardToken({ action })}
        {action.actionType === "steal" && (
          <StealToken action={action} teams={teams} />
        )}
        {action.actionType === "ballOver" && (
          <NewAttackToken action={action} teams={teams} />
        )}
        {action.actionType === "timeOut" && (
          <TimeOutToken action={action} teams={teams} />
        )}

        {action.shootingPlayerId &&
          PlayerToken({
            player: players.find((p) => p.playerId === action.shootingPlayerId),
            players,
            action,
            match,
            teams,
            logoHeight: 24,
          })}
        {action.cardPlayerId === "coach" && (
          <>
            <CoachToken
              team={teams.find((t) => t.teamId === action.cardTeamId)}
            />
          </>
        )}
        {action.cardPlayerId &&
          action.cardPlayerId !== "coach" &&
          PlayerToken({
            player: players.find((p) => p.playerId === action.cardPlayerId),
            players,
            action,
            match,
            teams,
          })}
        {action.shotType !== "open" && ShotTypeToken({ action })}
        {action.comment && ActionCommentToken({ action })}
        {substitutionTeam && (
          <TeamWrapper>
            <SpriteIcon item={substitutionTeam} height={24} />
            <TeamName>{substitutionTeam.teamName}</TeamName>
          </TeamWrapper>
        )}
        <Spacer />
      </TokensWrapper>
    </ActionRow>
  );
};

export default LiveCaptureActionDescription;

const ActionRow = styled.div`
  display: flex;
  align-items: center;
  padding: 5px 0;
  justify-content: center;
`;

const WrappedCustomIcon = styled(CustomIcon)`
  width: 50px;
  height: 50px;
  margin: 0 5px;
`;

const TokensWrapper = styled.div`
  display: flex;
  &:first-child {
    margin-left: 0;
  }
  flex-grow: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  align-items: center;
`;

const Spacer = styled.div`
  margin: auto;
`;

const PlayerWrapper = styled.div`
  display: flex;
  margin: 0 5px;
`;
const PlayerName = styled.div`
  display: flex;
  margin: 0 5px;
`;

const ActionTypeText = styled.div`
  display: flex;
  margin: 0 5px;
  text-transform: uppercase;
  padding: 5px 0;
`;

const TeamWrapper = styled.div`
  display: flex;
  align-items: center;
  margin: 0 5px;
`;

const TeamName = styled.div`
  display: flex;
  margin: 0 5px;
`;

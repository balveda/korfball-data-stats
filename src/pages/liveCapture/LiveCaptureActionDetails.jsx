import React from "react";
import styled from "styled-components";

import { useDispatchUiState } from "../../context/UiContext";

import CustomIcon from "../../components/common/CustomIcon";
import IconWrapper from "../../components/common/IconWrapper";

import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";

import { convertToMinutes } from "../../utils/formatText";

import { TOGGLE_ACTIONS_TABLE } from "../../context/uiStateTypes";

import {
  PlayerToken,
  SubCountToken,
  PlayersSubToken,
  ActionCommentToken,
  ShotTypeToken,
  CardToken,
  WhistleTypeToken,
  ResumeToken,
  StealToken,
  NewAttackToken,
  TimeOutToken,
  CoachToken,
  TeamToken,
} from "../../components/common/Tokens";

const LiveCaptureActionDetails = ({
  teams,
  players,
  action,
  videoState,
  handleSeekTo,
  match,
  accent,
  actions = null,
  hideMatchTime = false,
  setEditAction,
  editableActionTypes,
}) => {
  const dispatchUiState = useDispatchUiState();
  const { homeScore, awayScore, possessionTeamId } = action;
  const possessionTeam = teams.find((t) => t.teamId === possessionTeamId);
  const linkToEditPlayer = editableActionTypes.includes(action.actionType);
  return (
    <ActionRow
      accent={accent}
      showCursorPointer={linkToEditPlayer}
      onClick={() => (linkToEditPlayer ? setEditAction(action) : null)}
    >
      <TokensWrapper>
        {!action.goal && ["shot"].includes(action.actionType) && (
          <CustomIcon
            iconType={action.actionType}
            size={15}
            fill={action.shotOutcome === "hit" ? "yellow" : "#fff"}
            stroke="#000"
          />
        )}
        {action.goal === 1 && (
          <CustomIcon iconType="ball" size={15} fill="#fff" stroke="#000" />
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
        {actions &&
          ["substitution", "forceSub"].includes(action.actionType) &&
          action.substitutionTeamId &&
          SubCountToken({ action, actions, teams })}
        {["resume"].includes(action.actionType) &&
          ResumeToken({ team: possessionTeam })}
        {action.shootingPlayerId &&
          PlayerToken({
            player: players.find((p) => p.playerId === action.shootingPlayerId),
            players,
            action,
            match,
            teams,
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
        {action.actionType === "substitution" &&
          PlayersSubToken({ action, players, teams })}
        {action.actionType === "startTeam" && match.startTeamId && (
          <ActionRow>
            <StartTeamText>Start team:</StartTeamText>
            <TeamToken
              team={teams.find((t) => t.teamId === match.startTeamId)}
            />
          </ActionRow>
        )}
        <Spacer />
      </TokensWrapper>

      <RightSideWrapper widthString={hideMatchTime ? "auto" : "110px"}>
        {(action.goal || action.endOfPeriod || action.startOfPeriod) && (
          <ScoreBox data-tip="score">{`${homeScore}-${awayScore}`}</ScoreBox>
        )}
        {((!hideMatchTime && !!action.matchTimeInPeriod) ||
          action.matchTimeInPeriod === 0) && (
          <ActionTime data-tip="time in period">
            {` ${convertToMinutes(action.matchTimeInPeriod)}`}
          </ActionTime>
        )}
        {handleSeekTo &&
          !action.notCapturedOnVideo &&
          action.clockStatus !== "matchNotStarted" && (
            <IconWrapper
              size={22}
              onClick={() => {
                handleSeekTo({
                  seekToTime: action.createdAt - videoState.navigationOffset,
                  seekNotification: {
                    seekFromTime: videoState.playedSeconds,
                    seekToTime: action.createdAt - videoState.navigationOffset,
                    seekRealTime: Date.now(),
                    seekType: "actionsTable",
                    seekLabel: "",
                  },
                });
                dispatchUiState({ type: TOGGLE_ACTIONS_TABLE });
              }}
              data-tip="play from this action"
            >
              <PlayIcon />
            </IconWrapper>
          )}
      </RightSideWrapper>
    </ActionRow>
  );
};

export default LiveCaptureActionDetails;

const ActionRow = styled.div`
  display: flex;
  padding: 4px;
  width: 100%;
  font-size: 14px;
  align-items: center;
  cursor: ${(props) => (props.showCursorPointer ? "pointer" : "default")};
`;

const ScoreBox = styled.div`
  display: flex;
  margin-right: 5px;
  justify-content: center;
  flex-direction: column;
  margin-right: 4px;
  text-align: right;
  font-size: 12px;
  opacity: 0.6;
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
  align-items: center;
`;

const RightSideWrapper = styled.div`
  display: flex;
  padding-right: 5px;
  justify-content: flex-end;
  align-items: right;
  width: ${(props) => props.widthString};
`;

const ActionTime = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  margin-right: 5px;
  text-align: right;
  font-size: 12px;
  opacity: 0.6;
`;

const Spacer = styled.div`
  margin: auto;
`;

const StartTeamText = styled.div`
  display: flex;
`;

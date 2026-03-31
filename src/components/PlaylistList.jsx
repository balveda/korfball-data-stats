import React from "react";
import styled from "styled-components";

import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";
import { useDispatchUiState } from "../context/UiContext";
import PanelRow from "./common/PanelRow";
import CustomIcon from "./common/CustomIcon";

import { DivisionToken } from "./common/Tokens";

import { convertToMinutes } from "../utils/formatText";

import { CREATE_MODAL_OBJECT } from "../context/uiStateTypes";
import {
  PlayerToken,
  HitKorfOutcomeToken,
  ShotTypeToken,
  CardToken,
  WhistleTypeToken,
  ResumeToken,
  StealToken,
  NewAttackToken,
} from "./common/Tokens";

const PlaylistList = ({
  playlistState,
  teams,
  players,
  videoState,
  playlistObject,
  playlistActions,
  handleSeekTo,
  playlistPlayingFromThisTab,
}) => {
  const dispatchUiState = useDispatchUiState();
  const { offsetBefore } = playlistState;

  let displayActions = playlistActions;

  const { playlistType } = playlistObject;
  if (playlistType === "attacks") {
    displayActions = playlistActions.filter((a) => a.startAttackIndex);
  }

  const ActionDetailRow = ({ action, index }) => {
    const { homeScore, awayScore, possessionTeamId } = action;
    const possessionTeam = teams.find((t) => t.teamId === possessionTeamId);
    return (
      <ActionRow
        clickable={true}
        accent={index % 2 === 0}
        className={action.actionType}
        shouldHover={true}
        fade={
          playlistPlayingFromThisTab &&
          action.createdAt < videoState.playedSeconds - 2
        }
        onClick={(event) => {
          dispatchUiState({
            type: CREATE_MODAL_OBJECT,
            payload: {
              value: {
                modalType: "action",
                actionId: action.actionId,
                modalId: action.actionId,
                x: event.clientX,
                y: event.clientY,
                headerText: "Action details",
                customPosition: true,
              },
            },
          });
        }}
      >
        <TokensWrapper>
          {!action.goal && ["shot"].includes(action.actionType) && (
            <CustomIcon
              iconType={action.actionType}
              size={15}
              fill="#fff"
              stroke="#000"
            />
          )}
          {action.actionType === "ballOver" && (
            <NewAttackToken action={action} teams={teams} />
          )}
          {action.goal === 1 && <CustomIcon iconType="ball" size={15} />}
          {action.whistleType && WhistleTypeToken({ action, teams })}
          {action.cardType && CardToken({ action })}
          {action.actionType === "steal" && (
            <StealToken action={action} teams={teams} />
          )}

          {["resume"].includes(action.actionType) &&
            ResumeToken({ team: possessionTeam })}
          {action.shootingPlayerId &&
            PlayerToken({
              player: players.find(
                (p) => p.playerId === action.shootingPlayerId
              ),
              teams,
            })}
          {action.shotType && ShotTypeToken({ action })}
          {action.shot && !action.goal && HitKorfOutcomeToken({ action })}
        </TokensWrapper>
        <RightSideWrapper>
          {true && (
            <ScoreBox data-tip="score">{`${homeScore}-${awayScore} - `}</ScoreBox>
          )}
          {(!!action.matchTimeInPeriod || action.matchTimeInPeriod === 0) && (
            <ActionTime data-tip="time in period">
              {convertToMinutes(action.matchTimeInPeriod)}
            </ActionTime>
          )}
          {false && playlistPlayingFromThisTab && !videoState.playing && (
            <PlayIconWrapper
              size={26}
              onClick={() => {
                handleSeekTo({
                  seekToTime: action.createdAt - offsetBefore,
                  seekNotification: {
                    seekFromTime: videoState.playedSeconds,
                    seekToTime: action.createdAt - offsetBefore,
                    seekRealTime: Date.now(),
                    seekType: "playlist",
                    seekLabel: "",
                  },
                });
              }}
              data-tip="play from this action"
            >
              <PlayIcon />
            </PlayIconWrapper>
          )}
        </RightSideWrapper>
      </ActionRow>
    );
  };

  const AttackDetailRow = ({ action, index }) => {
    const { homeScore, awayScore } = action;
    const attackGoal = playlistActions
      .filter((a) =>
        a.startAttackIndex
          ? a.startAttackIndex === action.startAttackIndex
          : a.attackIndex === action.startAttackIndex
      )
      .find((a) => a.goal);
    const showAttackDetail =
      index === 0 &&
      playlistActions
        .filter((a) =>
          a.startAttackIndex
            ? a.startAttackIndex === action.startAttackIndex
            : a.attackIndex === action.startAttackIndex
        )
        .find((a) => a.shot);
    return (
      <>
        <AttackRow
          clickable={false}
          accent={index % 2 === 0}
          showBorders={index === 0}
          showBottomBorder={index === 0 && !showAttackDetail}
        >
          <DivisionToken
            short={true}
            divisionLabel={
              action.actionType === "ballOver"
                ? action.defenceDivision
                : action.attackDivision
            }
            team={teams.find(
              (t) =>
                t.teamId ===
                (action.actionType === "ballOver"
                  ? action.defenceTeamId
                  : action.attackTeamId)
            )}
          />
          <AttackShotsWrapper>
            {playlistActions
              .filter((a) => a.shot && !a.goal)
              .filter((a) =>
                a.startAttackIndex
                  ? a.startAttackIndex === action.startAttackIndex
                  : a.attackIndex === action.startAttackIndex
              )
              .map((a) => {
                return (
                  <CustomIcon
                    key={`shot${a.actionId}`}
                    iconType="shot"
                    size={15}
                    fill="#fff"
                    stroke="#000"
                  />
                );
              })}
            {attackGoal && (
              <CustomIcon iconType="ball" size={15} fill="#fff" stroke="#000" />
            )}
            {!playlistActions
              .filter((a) =>
                a.startAttackIndex
                  ? a.startAttackIndex === action.startAttackIndex
                  : a.attackIndex === action.startAttackIndex
              )
              .find((a) => a.shot) && <NoShotsText>no shot</NoShotsText>}
          </AttackShotsWrapper>
          <AttacksRightSideWrapper>
            {attackGoal && (
              <ScoreBox data-tip="score">{`${homeScore}-${awayScore} - `}</ScoreBox>
            )}
            {(!!action.matchTimeInPeriod || action.matchTimeInPeriod === 0) && (
              <ActionTime data-tip="time in period">
                {convertToMinutes(action.matchTimeInPeriod)}
              </ActionTime>
            )}
            {false && playlistPlayingFromThisTab && !videoState.playing && (
              <PlayIconWrapper
                size={26}
                onClick={() => {
                  handleSeekTo({
                    seekToTime: action.createdAt - offsetBefore,
                    seekNotification: {
                      seekFromTime: videoState.playedSeconds,
                      seekToTime: action.createdAt - offsetBefore,
                      seekRealTime: Date.now(),
                      seekType: "playlist",
                      seekLabel: "",
                    },
                  });
                }}
                data-tip="play from this action"
              >
                <PlayIcon />
              </PlayIconWrapper>
            )}
          </AttacksRightSideWrapper>
        </AttackRow>
        {showAttackDetail && (
          <AttackDetailSection>
            {playlistActions
              .filter((a) => a.shot)
              .filter((a) =>
                a.startAttackIndex
                  ? a.startAttackIndex === action.startAttackIndex
                  : a.attackIndex === action.startAttackIndex
              )
              .map((a, i) => {
                return (
                  <ActionDetailRow
                    key={`attackAction${a.actionId}`}
                    action={a}
                    index={i}
                  />
                );
              })}
          </AttackDetailSection>
        )}
      </>
    );
  };

  return (
    <Container>
      {displayActions.map((action, index) => {
        return playlistType === "attacks" ? (
          <AttackDetailRow
            action={action}
            index={index}
            key={`attackRow${action.actionId}`}
          />
        ) : (
          <ActionDetailRow
            action={action}
            index={index}
            key={`actionRow${action.actionId}`}
          />
        );
      })}
      {displayActions.length === 0 && (
        <ActionRow>No playlist actions</ActionRow>
      )}
    </Container>
  );
};

export default PlaylistList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  height: 100%;
  min-height: 400px;
  height: 100%;
  flex-grow: 1;
  margin-right: 10px;
`;

const AttackShotsWrapper = styled.div`
  display: flex;
  margin-left: auto;
`;

const AttackDetailSection = styled(PanelRow)`
  display: flex;
  flex-direction: column;
  margin: 0 10px;
  border: ${(props) => `1px solid ${props.theme.colours.whiteOpacity20}`};
  border-top: 0;
`;

const NoShotsText = styled.div`
  display: flex;
  opacity: 0.6;
`;

const ActionRow = styled(PanelRow)`
  padding: 5px;
  width: 100%;
  opacity: ${(props) => (props.fade ? 0.5 : 1)};
  min-height: 40px;
  justify-content: center;
  align-items: center;
`;

const AttackRow = styled(PanelRow)`
  margin: 0 10px;
  border: ${(props) =>
    props.showBorders ? `1px solid ${props.theme.colours.whiteOpacity20}` : ""};
  border-bottom: ${(props) =>
    props.showBottomBorder
      ? `1px solid ${props.theme.colours.whiteOpacity20}`
      : `1px solid ${props.theme.colours.whiteOpacity10}`};
  min-height: 40px;
`;

const PlayIconWrapper = styled.svg`
  display: flex;
  flex-direction: row;
  color: ${(props) => props.theme.colours.menuIconColour};
  &:hover {
    color: ${(props) => props.theme.colours.menuIconHoverColour};
  }
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  margin: 2px;
  padding: 2px;
  border-radius: 5px;
  cursor: pointer;
`;

const ScoreBox = styled.div`
  display: flex;
  margin-right: 5px;
  justify-content: center;
  flex-direction: column;
  margin-right: 4px;
  text-align: right;
  font-size: 10px;
  opacity: 0.6;
`;

const TokensWrapper = styled.div`
  display: flex;
  &:first-child {
    margin-left: 0;
  }
  width: 350px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  align-items: center;
`;

const RightSideWrapper = styled.div`
  display: flex;
  flex: 1;
  padding-right: 5px;
  justify-content: flex-end;
  align-items: right;
  min-width: 120px;
`;

const AttacksRightSideWrapper = styled.div`
  display: flex;
  padding-right: 5px;
  justify-content: flex-end;
  align-items: right;
  min-width: 120px;
`;

const ActionTime = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  margin-right: 5px;
  text-align: right;
  font-size: 10px;
  opacity: 0.6;
`;

import React, { useState } from "react";
import styled from "styled-components";

import { useDispatchUiState } from "../../context/UiContext";

import { Timer as ClockRunningIcon } from "@styled-icons/material/Timer";
import { TimerOff as ClockStoppedIcon } from "@styled-icons/material/TimerOff";
import { DragIndicator as DragIcon } from "@styled-icons/material/DragIndicator";
import { Pending as PendingIcon } from "@styled-icons/material/Pending";
import { KeyboardArrowLeft as PreviousIcon } from "@styled-icons/material/KeyboardArrowLeft";
import { KeyboardArrowRight as NextIcon } from "@styled-icons/material/KeyboardArrowRight";
import { Refresh as RefreshIcon } from "@styled-icons/material/Refresh";

import WizzardCommandsSection from "./WizzardCommandsSection";

import SpriteIcon from "./../common/SpriteIcon";

import IconWrapper from "../common/IconWrapper";
import CustomIcon from "../common/CustomIcon";

import { convertToSecondsWithSign } from "../../utils/formatText";

import { handleGetLivePendingSubs } from "../../utils/matchCaptureHelperFunctions";

import { PROCESS_WIZZARD_COMMAND } from "../../hooks/wizzardTypes";
import { TOGGLE_SHOW_PENDING_SUBS } from "./../../context/uiStateTypes";

const WizzardStatus = ({
  teams,
  newAction,
  dataInput,
  currentInputIndex,
  wizzardState,
  dispatchWizzardState,
  allActions,
  videoState,
  pendingSubs,
  match,
  handleSeekTo,
  competition,
  setPendingSubs,
}) => {
  const dispatchUiState = useDispatchUiState();
  const [apiCallStatus, setApiCallStatus] = useState("");
  const possessionTeam =
    newAction && newAction.possessionTeamId
      ? teams.find((t) => t.teamId === newAction.possessionTeamId)
      : null;
  const lastAction = allActions.length
    ? allActions[allActions.length - 1]
    : null;
  const currentScore = lastAction
    ? lastAction.clockStatus === "matchNotStarted"
      ? 0
      : lastAction.homeScore + lastAction.awayScore
    : null;
  const lastActionTime = lastAction ? lastAction.createdAt : null;
  const timeSinceLastAction =
    lastActionTime && videoState.playedSeconds - lastActionTime;

  const activePeriods = allActions.reduce((acc, val) => {
    if (val.startOfPeriod) return acc + 1;
    if (val.endOfPeriod) {
      return acc - 1;
    } else {
      return acc;
    }
  }, 0);
  const timeToEndOfPeriod =
    match.matchDuration / match.matchPeriods - lastAction.matchTimeInPeriod;
  const showPendingSubsButton =
    !match.matchComplete &&
    pendingSubs &&
    pendingSubs.length !== 0 &&
    pendingSubs.find((p) => !p.complete && p.totalScore < currentScore + 1);
  const showRefreshData = !match.finished;
  let videoStart;
  let streamRealStartTime;
  let timeBehindLive;
  if (match.actualStartTime && !match.matchComplete) {
    videoStart = new Date(match.actualStartTime);
    streamRealStartTime = videoStart.getTime() / 1000;
    timeBehindLive =
      Date.now() / 1000 - streamRealStartTime - videoState.playedSeconds;
  }

  const handleGetLivePendingSubsClick = async () => {
    setApiCallStatus("loading");
    const success = await handleGetLivePendingSubs({
      setPendingSubs,
      wkMatchId: match.wkMatchId,
      competitionId: match.competitionId,
      seniorInternationalMatch: match.seniorInternationalMatch,
    });
    if (success) {
      setApiCallStatus("success");
    } else {
      setApiCallStatus("failed");
    }
  };

  return (
    <Container>
      <IconWrapper
        data-tip="drag to reposition"
        size={28}
        grabbable={true}
        className="wizzard-handle"
      >
        <DragIcon />
      </IconWrapper>
      {match.matchComplete && !dataInput && (
        <ButtonText>Match complete</ButtonText>
      )}
      {newAction && !dataInput && !match.matchComplete && (
        <StatusSection>
          {possessionTeam && (
            <PossessionStatus>
              <CustomIcon iconType="ball" size={16} />
              <SpriteIcon item={possessionTeam} height={16} />
              <TeamName>{possessionTeam.teamNameShort}</TeamName>
            </PossessionStatus>
          )}
          <ClockRunningIconWrapper
            size={24}
            active={newAction.clockStatus === "clockRunning"}
          >
            {newAction.clockStatus === "clockRunning" ? (
              <ClockRunningIcon />
            ) : (
              <ClockStoppedIcon />
            )}
          </ClockRunningIconWrapper>

          {timeBehindLive && (
            <TimingDiv>{`Live: ${convertToSecondsWithSign(
              timeBehindLive
            )}`}</TimingDiv>
          )}
        </StatusSection>
      )}
      {newAction && (
        <WizzardCommandsSection
          newAction={newAction}
          dataInput={dataInput}
          currentInputIndex={currentInputIndex}
          dispatchWizzardState={dispatchWizzardState}
          wizzardState={wizzardState}
        />
      )}

      {newAction && !dataInput && (
        <WarningSection>
          {activePeriods > 0 && timeToEndOfPeriod < 60 && (
            <MetaButton
              active
              onClick={() => {
                dispatchWizzardState({
                  type: PROCESS_WIZZARD_COMMAND,
                  payload: {
                    wizzardCommand: "endPeriod",
                    teams,
                    match,
                    allActions,
                    createdAt: videoState.playedSeconds,
                    competition,
                  },
                });
              }}
            >
              <IconWrapper size={20} clickable>
                <ClockStoppedIcon />
              </IconWrapper>
              <ButtonText>End Period</ButtonText>
            </MetaButton>
          )}
          {timeSinceLastAction !== 0 && (
            <MetaButton
              active
              onClick={() => {
                handleSeekTo({
                  seekToTime: lastAction.createdAt,
                  seekNotification: {
                    seekFromTime: videoState.playedSeconds,
                    seekToTime: lastAction.createdAt,
                    seekRealTime: Date.now(),
                    seekType: "capture",
                    seekLabel: "",
                  },
                });
              }}
            >
              {timeSinceLastAction > 0 && (
                <DirectionToLastActionIconWrapper size={20}>
                  <PreviousIcon />
                </DirectionToLastActionIconWrapper>
              )}
              <ButtonText>{`${
                timeSinceLastAction > 0
                  ? `${convertToSecondsWithSign(-timeSinceLastAction)} `
                  : ""
              }Last action ${
                timeSinceLastAction < 0
                  ? `${convertToSecondsWithSign(-timeSinceLastAction)} `
                  : ""
              }`}</ButtonText>
              {timeSinceLastAction < 0 && (
                <DirectionToLastActionIconWrapper size={20}>
                  <NextIcon />
                </DirectionToLastActionIconWrapper>
              )}
            </MetaButton>
          )}
          {showPendingSubsButton && (
            <MetaButton
              active={true}
              onClick={() => {
                dispatchUiState({ type: TOGGLE_SHOW_PENDING_SUBS });
              }}
            >
              <ButtonText>Substitutions</ButtonText>
              <IconWrapper size={20} right>
                <PendingIcon />
              </IconWrapper>
            </MetaButton>
          )}
          {showRefreshData && (
            <MetaButton
              active
              disabled={apiCallStatus === "loading"}
              onClick={handleGetLivePendingSubsClick}
            >
              <IconWrapper size={20}>
                <RefreshIcon />
              </IconWrapper>
              <ButtonText>
                {apiCallStatus === "loading" ? "loading..." : "Refresh data"}
              </ButtonText>
            </MetaButton>
          )}
        </WarningSection>
      )}
    </Container>
  );
};

export default WizzardStatus;

const Container = styled.div`
  display: flex;
  position: relative;
  width: 100%;
  height: ${(props) => props.theme.wizzard.statusContainerHeight}px;
  color: ${(props) => props.theme.colours.mainMatchColour};
  font-size: 24px;
  align-items: center;
`;

const StatusSection = styled.div`
  display: flex;
  align-items: center;
`;

const WarningSection = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const ClockRunningIconWrapper = styled(IconWrapper)`
  opacity: ${(props) => (props.active ? 0.8 : 0.4)};
`;

const PossessionStatus = styled.div`
  display: flex;
  border-radius: 3px;
  align-items: center;
  margin-left: 5px;
  margin-right: 5px;
  padding-left: 5px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity60};
`;

const TeamName = styled.div`
  display: flex;
  margin-left: 5px;
  margin-right: 3px;
  font-size: 16px;
  user-select: none;
`;

const TimingDiv = styled.div`
  display: flex;
  white-space: nowrap;
  user-select: none;
  margin-right: 10px;
  padding: 5px 0;
  opacity: 0.7;
  font-size: 18px;
`;

const MetaButton = styled.button`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity60};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    background: ${(props) =>
      props.colour || props.theme.colours.blackOpacity80};
    color: ${(props) => props.textColour || props.theme.colours.whiteOpacity80};
  }
  opacity: ${(props) => (props.active ? 1 : 0.5)};
  &:active {
    transform: translateY(2px);
  }
  color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60};
  background-color: ${(props) =>
    props.colour || props.theme.colours.blackOpacity60};
  cursor: pointer;
  margin-right: 5px;
  margin-left: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  font-size: 14px;
`;

const DirectionToLastActionIconWrapper = styled(IconWrapper)`
  margin-left: 0;
  margin-right: 0;
`;

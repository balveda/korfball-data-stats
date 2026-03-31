import React from "react";
import styled from "styled-components";

import { useUiState, useDispatchUiState } from "../context/UiContext";

import { KeyboardArrowRight as NextIcon } from "@styled-icons/material/KeyboardArrowRight";
import { Settings as SettingsIcon } from "@styled-icons/material/Settings";
import { Cancel as CancelIcon } from "@styled-icons/material/Cancel";

import { getNextSkipData } from "../utils/videoStateFunctions";
import SkipSettings from "./SkipSettings";
import IconWrapper from "./common/IconWrapper";
import { SET_CANCEL_SKIP_OBJECT } from "../hooks/videoStateTypes";
import { TOGGLE_SHOW_SKIP_SETTINGS } from "../context/uiStateTypes";

const convertToMinutes = (totalSeconds) => {
  const minutes = Math.abs(totalSeconds / 60);
  const seconds = Math.floor(Math.abs(totalSeconds)) % 60;
  const extraZero = seconds < 10 ? "0" : "";
  const sign = totalSeconds < 0 ? "-" : "";
  const padSpace = minutes > 10 ? "" : " ";

  if (minutes < 1) {
    return `${Math.floor(totalSeconds)}s`;
  }
  return `${sign}${padSpace}${Math.floor(
    minutes
  ).toString()}:${extraZero}${seconds}`;
};

const SkipControl = ({
  dispatchVideoState,
  allActions,
  videoState,
  currentActionIndex,
  handleSeekTo,
}) => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const {
    playedSeconds,
    skipWhenClockStopped,
    skipOffsetBeforeStart,
    cancelSkipObject,
    skipLimitTime,
    showSkipBeforeSkipTime,
  } = videoState;

  const { showSkipSettings } = uiState;

  const currentAction = allActions.find(
    (a) => a.actionIndex === currentActionIndex
  );

  const nextSkipData = getNextSkipData({
    videoState,
    actions: allActions,
    currentActionIndex,
  });

  const timeToSkip = nextSkipData
    ? nextSkipData.nextSkipTime - playedSeconds
    : null;

  const nextSkipToTime = nextSkipData?.nextSkipToTime;

  const showSkipControl =
    skipWhenClockStopped &&
    (!cancelSkipObject || cancelSkipObject.nextSkipToTime !== nextSkipToTime) &&
    timeToSkip &&
    timeToSkip > 0 &&
    timeToSkip < showSkipBeforeSkipTime &&
    nextSkipToTime;

  const manualSkipToTime =
    currentAction &&
    currentAction.clockStatus === "clockStopped" &&
    allActions.reduce((acc, val) => {
      return val.createdAt > playedSeconds &&
        val.clockStatus === "clockRunning" &&
        !acc
        ? val.createdAt - skipOffsetBeforeStart
        : acc;
    }, null);

  const manualSkipGap = manualSkipToTime
    ? manualSkipToTime - playedSeconds
    : null;

  const showManualSkipControl =
    !showSkipControl &&
    manualSkipToTime &&
    manualSkipGap &&
    manualSkipGap > skipLimitTime / 2;
  const toggleShowSettings = () => {
    dispatchUiState({ type: TOGGLE_SHOW_SKIP_SETTINGS });
  };

  return (
    <Container>
      {!showSkipSettings && !!showSkipControl && (
        <Text>{`Auto skip in ${convertToMinutes(timeToSkip)}`}</Text>
      )}
      {!showSkipSettings && !!showSkipControl && (
        <MetaButton
          text="Cancel skip"
          textColour="white"
          iconPosition="right"
          onClick={() => {
            dispatchVideoState({
              type: SET_CANCEL_SKIP_OBJECT,
              payload: {
                cancelSkipObject: !!nextSkipToTime,
              },
            });
          }}
        >
          <IconWrapper size={18}>
            <CancelIcon />
          </IconWrapper>
          <ButtonText>Cancel skip</ButtonText>
        </MetaButton>
      )}

      {!showSkipSettings && !!showManualSkipControl && (
        <MetaButton
          iconPosition="right"
          onClick={() => {
            handleSeekTo({
              seekToTime: manualSkipToTime,
              seekNotification: {
                seekFromTime: videoState.playedSeconds,
                seekToTime: manualSkipToTime,
                seekRealTime: Date.now(),
                seekType: "skip",
                seekLabel: "",
              },
            });
          }}
        >
          <IconWrapper size={18}>
            <NextIcon />
          </IconWrapper>
          <ButtonText>{`Skip to match play +${convertToMinutes(
            manualSkipGap
          )}`}</ButtonText>
        </MetaButton>
      )}
      <SkipSettingWrapper>
        {showSkipSettings && (
          <SkipSettings
            dispatchVideoState={dispatchVideoState}
            videoState={videoState}
            toggleShowSettings={toggleShowSettings}
          />
        )}
        {!showSkipSettings && (
          <MetaButton iconPosition="right" onClick={toggleShowSettings}>
            <IconWrapper size={18}>
              <SettingsIcon />
            </IconWrapper>
            <ButtonText>{`Auto skip ${
              skipWhenClockStopped ? "ON" : "OFF"
            }`}</ButtonText>
          </MetaButton>
        )}
      </SkipSettingWrapper>
    </Container>
  );
};

export default SkipControl;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-left: auto;
  position: relative;
`;

const Text = styled.div`
  display: flex;
  margin-right: 10px;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: ${(props) =>
    props.iconPosition === "right" ? "row-reverse" : "row"};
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
  background-color: ${(props) => props.theme.colours.blackOpacity40};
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
  white-space: nowrap;
`;

const SkipSettingWrapper = styled.div`
  display: flex;
  position: relative;
`;

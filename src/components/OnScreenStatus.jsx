import React from "react";
import styled from "styled-components";

import { PlayCircle as PlayIcon } from "@styled-icons/material/PlayCircle";
import { PauseCircle as PauseIcon } from "@styled-icons/material/PauseCircle";
import { KeyboardArrowLeft as BackIcon } from "@styled-icons/material/KeyboardArrowLeft";
import { KeyboardArrowRight as NextIcon } from "@styled-icons/material/KeyboardArrowRight";

import { getNavigationTypes } from "../utils/getNavigationTypes";
import { getNavigationSeekToTime } from "../utils/videoStateFunctions";

import {
  PLAY_VIDEO,
  PAUSE_VIDEO,
  TOGGLE_PLAY_PAUSE,
  SKIP_FORWARD_BY_NAV_TYPE,
  SKIP_BACK_BY_NAV_TYPE,
} from "../hooks/videoStateTypes";

function OnScreenStatus({
  videoState,
  dispatchVideoState,
  allActions,
  uiState,
  handleSeekTo,
}) {
  const navigationTypes = getNavigationTypes(uiState.pageMode);
  const { lastKeyCommand } = videoState;
  const currentNavigationObject = navigationTypes.find(
    (t) => t.type === videoState.currentNavigationType
  );
  const { timeNavigation, label, labels } = currentNavigationObject;
  const timeNavigationSize = 80;

  const currentNavigationTypeObject = navigationTypes.find(
    (n) => n.type === videoState.currentNavigationType
  );
  const previousSeekToTime = currentNavigationTypeObject.commandTypes
    ? getNavigationSeekToTime({
        allActions,
        commandType: currentNavigationTypeObject.commandTypes[0],
        videoState,
      })
    : videoState.playedSeconds + currentNavigationTypeObject.values[0];

  const nextSeekToTime = currentNavigationTypeObject.commandTypes
    ? getNavigationSeekToTime({
        allActions,
        commandType: currentNavigationTypeObject.commandTypes[1],
        videoState,
      })
    : videoState.playedSeconds + currentNavigationTypeObject.values[1];

  return (
    <Container onClick={() => dispatchVideoState({ type: TOGGLE_PLAY_PAUSE })}>
      {currentNavigationObject && (
        <NavigationWrapper
          width={timeNavigationSize}
          height={timeNavigationSize}
          borderRadius={timeNavigation ? "10px" : "10px"}
          active={lastKeyCommand === SKIP_BACK_BY_NAV_TYPE}
          hidden={!previousSeekToTime}
          onClick={(e) => {
            if (previousSeekToTime) {
              e.stopPropagation();
              handleSeekTo({
                seekToTime: previousSeekToTime,
                seekNotification: {
                  seekFromTime: videoState.playedSeconds,
                  seekToTime: previousSeekToTime,
                  seekRealTime: Date.now(),
                  seekType: "onScreenStatus",
                  seekLabel: "",
                },
              });
            }
          }}
        >
          <BackWrapper
            width={(timeNavigationSize * 3) / 6}
            height={(timeNavigationSize * 3) / 6}
            marginTop={timeNavigation ? 0 : -timeNavigationSize / 4}
          >
            <BackIcon />
          </BackWrapper>
          <Text
            fontSize={
              label.length > 2 ? timeNavigationSize / 4 : timeNavigationSize / 3
            }
            marginLeft={0}
          >{`${timeNavigation ? label : labels[0]}`}</Text>
        </NavigationWrapper>
      )}
      <PlayPauseWrapper
        active={[PLAY_VIDEO, PAUSE_VIDEO, TOGGLE_PLAY_PAUSE].includes(
          lastKeyCommand
        )}
      >
        <IconWrapper width={80} height={80}>
          {videoState.playing ? <PlayIcon /> : <PauseIcon />}
        </IconWrapper>
      </PlayPauseWrapper>
      {currentNavigationObject && (
        <NavigationWrapper
          width={timeNavigationSize}
          height={timeNavigationSize}
          borderRadius={timeNavigation ? "10px" : "10px"}
          active={lastKeyCommand === SKIP_FORWARD_BY_NAV_TYPE}
          onClick={(e) => {
            if (nextSeekToTime) {
              e.stopPropagation();
              handleSeekTo({
                seekToTime: nextSeekToTime,
                seekNotification: {
                  seekFromTime: videoState.playedSeconds,
                  seekToTime: nextSeekToTime,
                  seekRealTime: Date.now(),
                  seekType: "onScreenStatus",
                  seekLabel: "",
                },
              });
            }
          }}
          hidden={!nextSeekToTime}
        >
          <Text
            fontSize={
              label.length > 2 ? timeNavigationSize / 4 : timeNavigationSize / 3
            }
            marginLeft={timeNavigationSize / 10}
            marginRight={-timeNavigationSize / 10}
          >{`${timeNavigation ? label : labels[1]}`}</Text>
          <NextWrapper
            width={(timeNavigationSize * 3) / 6}
            height={(timeNavigationSize * 3) / 6}
          >
            <NextIcon />
          </NextWrapper>
        </NavigationWrapper>
      )}
    </Container>
  );
}

export default OnScreenStatus;

const Container = styled.div`
  display: flex;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  opacity: 0.9;
  border-radius: 10px;
  color: white;
  z-index: 100000;
  padding: 10px;
`;

const PlayPauseWrapper = styled.div`
  display: flex;
  margin: auto 30px auto 30px;
  cursor: pointer;
  opacity: ${(props) => (props.active ? 1 : 0.5)};
  &:hover {
    opacity: 1;
  }
`;

const BackWrapper = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  margin: auto 0 auto 0;
`;

const NextWrapper = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  margin: auto;
`;

const IconWrapper = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  margin: auto;
`;

const NavigationWrapper = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  margin: auto;
  border-radius: ${(props) => props.borderRadius};
  border: 4px solid white;
  justify-content: center;
  align-items: center;
  opacity: ${(props) => (props.active ? 1 : 0.5)};
  cursor: pointer;
  &:hover {
    opacity: 1;
  }
  visibility: ${(props) => (props.hidden ? "hidden" : "visible")};
`;

const Text = styled.div`
  display: flex;
  align-items: center;
  font-size: ${(props) => props.fontSize}px;
  margin-left: ${(props) => (props.marginLeft ? `${props.marginLeft}px` : "")};
  margin-right: ${(props) =>
    props.marginRight ? `${props.marginRight}px` : ""};
`;

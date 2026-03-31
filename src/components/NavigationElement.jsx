import React, { useRef } from "react";
import styled from "styled-components";

import { useUiState } from "../context/UiContext";

import { SkipPrevious as BackSkipIcon } from "@styled-icons/material/SkipPrevious";
import { SkipNext as SkipIcon } from "@styled-icons/material/SkipNext";
import { KeyboardArrowLeft as BackIcon } from "@styled-icons/material/KeyboardArrowLeft";
import { KeyboardArrowRight as ForwardIcon } from "@styled-icons/material/KeyboardArrowRight";

import SpriteIcon from "./common/SpriteIcon";
import IconWrapper from "./common/IconWrapper";

import { getNavigationSeekToTime } from "../utils/videoStateFunctions";

import { SET_NAVIGATION_TYPE } from "../hooks/videoStateTypes";

const NavigationElement = ({
  navigationType,
  videoState,
  teams,
  allActions,
  currentActionIndex,
  widgetElement,
  handleSeekTo,
  dispatchVideoState,
}) => {
  const uiState = useUiState();
  const lastSeekActionIndex = useRef(null);
  if (!navigationType) return null;
  const { currentNavigationTeamId } = uiState;
  const { playedSeconds } = videoState;
  const currentNavigationTeam = teams.find(
    (t) => t.teamId === currentNavigationTeamId
  );
  const {
    label,
    type,
    values,
    iconType,
    showActiveTeam,
    commandTypes,
    labels,
  } = navigationType;
  const previousSeekToTime = commandTypes
    ? getNavigationSeekToTime({
        allActions,
        currentActionIndex: videoState,
        commandType: commandTypes[0],
        currentNavigationTeamId,
        videoState,
      })
    : values[0] + playedSeconds;

  const nextSeekToTime = commandTypes
    ? getNavigationSeekToTime({
        allActions,
        commandType: commandTypes[1],
        currentNavigationTeamId,
        videoState,
      })
    : values[1] + playedSeconds;
  return (
    <Container>
      <ControlWrapper
        data-tip={
          !previousSeekToTime
            ? null
            : iconType === "skip"
            ? "go back"
            : "seek back"
        }
        active={previousSeekToTime}
        size={28}
        onClick={() => {
          if (previousSeekToTime) {
            handleSeekTo({
              seekToTime: previousSeekToTime,
              seekNotification: {
                seekFromTime: videoState.playedSeconds,
                seekToTime: previousSeekToTime,
                seekRealTime: Date.now(),
                seekType: "navigation",
                seekLabel: "",
              },
            });
            if (!widgetElement) {
              dispatchVideoState({
                type: SET_NAVIGATION_TYPE,
                payload: { currentNavigationType: type },
              });
            }
            lastSeekActionIndex.current = currentActionIndex;
          }
        }}
      >
        {iconType === "skip" ? <BackSkipIcon /> : <BackIcon />}
      </ControlWrapper>
      {showActiveTeam && currentNavigationTeam ? (
        <TeamWrapper
          onClick={() => {
            dispatchVideoState({
              type: SET_NAVIGATION_TYPE,
              payload: { currentNavigationType: type },
            });
          }}
        >
          <SpriteIcon item={currentNavigationTeam} height={14} />
          <Text>{`${currentNavigationTeam.teamNameShort} ${label}`}</Text>
        </TeamWrapper>
      ) : (
        <Text
          data-tip={widgetElement ? null : "set as main navigation"}
          widgetElement={widgetElement}
          onClick={() => {
            if (!widgetElement) {
              dispatchVideoState({
                type: SET_NAVIGATION_TYPE,
                payload: { currentNavigationType: type },
              });
            }
          }}
        >
          {label}
        </Text>
      )}
      <ControlWrapper
        data-tip={
          !nextSeekToTime
            ? null
            : iconType === "skip"
            ? "go to next"
            : "seek forward"
        }
        active={nextSeekToTime}
        size={28}
        onClick={() => {
          if (nextSeekToTime) {
            handleSeekTo({
              seekToTime: nextSeekToTime,
              seekNotification: {
                seekFromTime: videoState.playedSeconds,
                seekToTime: nextSeekToTime,
                seekRealTime: Date.now(),
                seekType: "navigation",
                seekLabel: labels ? labels[1] : "",
              },
            });

            if (!widgetElement) {
              dispatchVideoState({
                type: SET_NAVIGATION_TYPE,
                payload: { currentNavigationType: type },
              });
            }
            lastSeekActionIndex.current = currentActionIndex;
          }
        }}
        right={true}
      >
        {iconType === "skip" ? <SkipIcon /> : <ForwardIcon />}
      </ControlWrapper>
    </Container>
  );
};

export default NavigationElement;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  background-color: ${(props) => props.theme.colours.blackOpacity20};
  border-radius: 4px;
`;

const TeamWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border: 1px solid transparent;
  cursor: pointer;
  border-radius: 3px;
  margin: 0 auto;
`;

const Text = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  cursor: ${(props) => (props.widgetElement ? "default" : "pointer")};
  white-space: nowrap;
  &:hover {
    color: ${(props) => props.theme.colours.white};
  }
  text-transform: capitalize;
`;

const ControlWrapper = styled(IconWrapper)`
  display: flex;
  background-color: ${(props) => props.theme.colours.blackOpacity20};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  border-radius: 4px;
`;

import React from "react";
import styled from "styled-components";
import Switch from "react-switch";

import { useUiState } from "../context/UiContext";

import { Close as CloseIcon } from "@styled-icons/material/Close";

import SecondsSliderInput from "./common/SecondsSliderInput";
import SecondsPositiveSliderInput from "./common/SecondsPositiveSliderInput";
import IconWrapper from "./common/IconWrapper";
import PanelRow from "./common/PanelRow";

import {
  SET_SKIP_BEFORE_START,
  SET_SKIP_AFTER_STOP,
  SET_SKIP_WHEN_STOPPED,
  SET_SKIP_LIMIT_TIME,
} from "../hooks/videoStateTypes";

const SkipSettings = ({
  dispatchVideoState,
  videoState,
  toggleShowSettings,
}) => {
  const uiState = useUiState();
  const { matchViewMode } = uiState;
  const {
    skipWhenClockStopped,
    skipOffsetAfterStop,
    skipOffsetBeforeStart,
    skipLimitTime,
  } = videoState;

  const setOffsetAfterStop = (value) => {
    dispatchVideoState({
      type: SET_SKIP_AFTER_STOP,
      payload: {
        skipOffsetAfterStop: value,
      },
    });
  };
  const setOffsetBeforeStart = (value) => {
    dispatchVideoState({
      type: SET_SKIP_BEFORE_START,
      payload: {
        skipOffsetBeforeStart: value,
      },
    });
  };

  const setOffsetBreakTime = (value) => {
    dispatchVideoState({
      type: SET_SKIP_LIMIT_TIME,
      payload: {
        skipLimitTime: value,
      },
    });
  };
  const handleChange = (value) => {
    dispatchVideoState({
      type: SET_SKIP_WHEN_STOPPED,
      payload: {
        skipWhenClockStopped: value,
      },
    });
  };

  return (
    <Container matchViewMode={matchViewMode}>
      <Row accent={true}>
        <HeaderText>Skip Settings</HeaderText>
        <ToggleSwitch
          checked={skipWhenClockStopped}
          onChange={handleChange}
          handleDiameter={20}
          uncheckedIcon={false}
          checkedIcon={false}
          height={20}
          width={38}
        />
        <IconWrapper
          size={22}
          clickable={true}
          className="skipSettings"
          right
          onClick={toggleShowSettings}
        >
          <CloseIcon />
        </IconWrapper>
      </Row>
      {!skipWhenClockStopped && (
        <Message>Enable to skip when match is stopped</Message>
      )}
      {skipWhenClockStopped && (
        <>
          <Row accent={true}>
            <SliderRow>
              <OffsetLabel>{`Skip break greater than`}</OffsetLabel>
              <OffsetTime>{`${skipLimitTime}s`}</OffsetTime>
              <SecondsPositiveSliderInput
                navigationOffset={skipLimitTime}
                setNavigationOffset={setOffsetBreakTime}
                min={5}
                max={15}
              />
            </SliderRow>
          </Row>
          <Row>
            <SliderRow>
              <OffsetLabel>{`Wait after clock stopped`}</OffsetLabel>
              <OffsetTime>{`${skipOffsetAfterStop}s`}</OffsetTime>
              <SecondsPositiveSliderInput
                navigationOffset={skipOffsetAfterStop}
                setNavigationOffset={setOffsetAfterStop}
                min={0}
                max={10}
              />
            </SliderRow>
          </Row>
          <Row accent={true}>
            <SliderRow>
              <OffsetLabel>{`Offset before start`}</OffsetLabel>
              <OffsetTime>{`${
                skipOffsetBeforeStart ? "-" : ""
              }${skipOffsetBeforeStart}s`}</OffsetTime>
              <SecondsSliderInput
                navigationOffset={skipOffsetBeforeStart}
                setNavigationOffset={setOffsetBeforeStart}
              />
            </SliderRow>
          </Row>
        </>
      )}
    </Container>
  );
};

export default SkipSettings;

const Container = styled.div`
  position: absolute;
  ${({ matchViewMode }) =>
    matchViewMode === "onScreen" &&
    `top:50px;
  `}
  ${({ matchViewMode }) =>
    matchViewMode === "withSidePanel" &&
    `bottom: 0;
  `}
  right: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: ${(props) => props.theme.colours.onScreenBackground};
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 5px;
  z-index: 100000;
  min-width: 500px;
  min-height: 200px;
`;

const Row = styled(PanelRow)`
  display: flex;
  width: 100%;
  align-items: center;
  padding: 3px;
`;

const Message = styled.div`
  display: flex;
`;

const ToggleSwitch = styled(Switch)`
  margin-top: 3px;
`;

const SliderRow = styled.div`
  display: flex;
  width: 100%;
  padding: 10px 10px 20px 5px;
`;

const OffsetLabel = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 240px;
  white-space: nowrap;
  margin-right: 5px;
`;

const OffsetTime = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: auto;
  font-size: 14px;
  width: 40px;
  white-space: nowrap;
  margin-right: 5px;
`;

const HeaderText = styled.div`
  display: flex;
  text-transform: uppercase;
  margin-right: 10px;
`;

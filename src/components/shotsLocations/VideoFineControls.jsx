import React from "react";
import styled from "styled-components";

import { KeyboardArrowLeft as PreviousIcon } from "@styled-icons/material/KeyboardArrowLeft";
import { KeyboardArrowRight as NextIcon } from "@styled-icons/material/KeyboardArrowRight";

import PanelRow from "../common/PanelRow";
import IconWrapper from "../common/IconWrapper";

const skipTimes = [
  { time: -0.5, label: "-1/2s" },
  { time: -0.25, label: "-1/4s" },
  { time: 0.25, label: "+1/4s" },
  { time: 0.5, label: "+1/2s" },
];

const VideoFineControls = ({ videoState, handleSeekTo }) => {
  return (
    <ControlRow>
      {skipTimes.map((skipTime) => {
        const { time, label } = skipTime;
        return (
          <MetaButton
            key={time}
            onClick={() => {
              handleSeekTo({
                seekToTime: videoState.playedSeconds + time,
                seekNotification: {
                  seekFromTime: videoState.playedSeconds,
                  seekToTime: videoState.playedSeconds + time,
                  seekRealTime: Date.now(),
                  seekType: "fineControls",
                  seekLabel: "",
                },
              });
            }}
          >
            <IconWrapper size={22}>{time < 0 && <PreviousIcon />}</IconWrapper>
            <ButtonText>{label}</ButtonText>
            <IconWrapper size={22}>{time > 0 && <NextIcon />}</IconWrapper>
          </MetaButton>
        );
      })}
    </ControlRow>
  );
};

export default VideoFineControls;

const ControlRow = styled(PanelRow)`
  padding: 5px 0;
  justify-content: space-between;
`;

const MetaButton = styled.button`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    background: ${(props) =>
      props.colour || props.theme.colours.blackOpacity80};
    color: ${(props) => props.textColour || props.theme.colours.whiteOpacity80};
  }
  opacity: ${(props) => (props.active ? 1 : 0.8)};
  &:active {
    transform: translateY(2px);
  }
  color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60};
  background-color: ${(props) =>
    props.colour || props.theme.colours.blackOpacity60};
  cursor: pointer;
  margin-right: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

import React from "react";
import styled from "styled-components";

import { NavigateNext as RightIcon } from "@styled-icons/material/NavigateNext";
import { NavigateBefore as LeftIcon } from "@styled-icons/material/NavigateBefore";
import { DoubleArrow as LastIcon } from "@styled-icons/material/DoubleArrow";

const CommentaryNotificationNavigation = ({
  handleSetDisplayActionIndex,
  displayActionIndex,
  lastAction,
}) => {
  const showPreviousControl = displayActionIndex > 1;
  const showLastControl = displayActionIndex < lastAction.wkActionIndex;
  const showNextControl = lastAction.wkActionIndex - displayActionIndex > 1;
  return (
    <Container>
      {showPreviousControl && (
        <ControlButton
          onClick={() => handleSetDisplayActionIndex(displayActionIndex - 1)}
          left
        >
          <IconWrapper size={50}>
            <LeftIcon />
          </IconWrapper>
          <ControlText left>Previous</ControlText>
        </ControlButton>
      )}
      {showNextControl && (
        <ControlButton
          onClick={() => handleSetDisplayActionIndex(displayActionIndex + 1)}
        >
          <ControlText>Next</ControlText>
          <IconWrapper size={50}>
            <RightIcon />
          </IconWrapper>
        </ControlButton>
      )}
      {showLastControl && (
        <ControlButton
          onClick={() => handleSetDisplayActionIndex(lastAction.wkActionIndex)}
        >
          <ControlText>Last</ControlText>
          <IconWrapper size={50}>
            <LastIcon />
          </IconWrapper>
        </ControlButton>
      )}
    </Container>
  );
};

export default CommentaryNotificationNavigation;

const Container = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  position: relative;
  padding: 0 5px;
  justify-content: flex-end;
`;

const IconWrapper = styled.svg`
  display: flex;
  color: ${(props) => props.textColour};
  fill: ${(props) => props.colour};
  cursor: pointer;
  height: ${(props) => `${(props.size * 2) / 3}px`};
  width: ${(props) => `${(props.size * 3) / 4}px`};
  opacity: 0.8;
  &:hover {
    opacity: 1;
  }
  @media (${(props) => props.theme.device.tablet}) {
    margin-left: ${(props) => (props.right ? "auto" : "")};
    height: ${(props) => `${props.size}px`};
    width: ${(props) => `${(props.size * 2) / 3}px`};
  }
`;

const ControlButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    opacity: 1;
  }
  opacity: 0.8;
  &:active {
    transform: translateY(2px);
  }
  cursor: pointer;
  margin: 3px;
  padding: 0;
  z-index: 1;
  margin-right: ${(props) => (props.left ? "auto" : null)};
  @media (${(props) => props.theme.device.tablet}) {
    padding: ${(props) => (!props.left ? "0 0 0 10px" : "0 10px 0 0")};
  }
`;

const ControlText = styled.div`
  display: none;
  align-items: center;
  cursor: pointer;
  z-index: 0;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

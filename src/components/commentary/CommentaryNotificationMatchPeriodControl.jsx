import React from "react";
import styled from "styled-components";

import { NavigateNext as RightIcon } from "@styled-icons/material/NavigateNext";
import { NavigateBefore as LeftIcon } from "@styled-icons/material/NavigateBefore";

const CommentaryNotificationMatchPeriodControl = ({
  matchPeriodObjects,
  displayPeriodObject,
  setDisplayMatchPeriod,
}) => {
  if (!matchPeriodObjects.length) return null;
  const matchPeriodObject = displayPeriodObject
    ? displayPeriodObject
    : matchPeriodObjects[matchPeriodObjects.length - 1];
  const previousMatchPeriodObject =
    matchPeriodObject.matchPeriodId > 1
      ? matchPeriodObjects.find(
          (p) => p.matchPeriodId === matchPeriodObject.matchPeriodId - 1
        )
      : null;
  const nextMatchPeriodObject =
    matchPeriodObject.matchPeriodId <= matchPeriodObjects.length - 1
      ? matchPeriodObjects.find(
          (p) => p.matchPeriodId === matchPeriodObject.matchPeriodId + 1
        )
      : null;

  return (
    <Container>
      <HeaderRow>
        <HeaderText>{matchPeriodObject.shortLabel}</HeaderText>
      </HeaderRow>
      {previousMatchPeriodObject && (
        <ControlButton
          onClick={() =>
            setDisplayMatchPeriod(previousMatchPeriodObject.matchPeriodId)
          }
        >
          <IconWrapper size={50} notClickable={!previousMatchPeriodObject}>
            <LeftIcon />
          </IconWrapper>

          <ControlText>{previousMatchPeriodObject.shortLabel}</ControlText>
        </ControlButton>
      )}
      {nextMatchPeriodObject && (
        <ControlButton
          onClick={() =>
            setDisplayMatchPeriod(nextMatchPeriodObject.matchPeriodId)
          }
          right
        >
          <ControlText>{nextMatchPeriodObject.shortLabel}</ControlText>
          <IconWrapper size={50} notClickable={!nextMatchPeriodObject}>
            <RightIcon />
          </IconWrapper>
        </ControlButton>
      )}
    </Container>
  );
};

export default CommentaryNotificationMatchPeriodControl;

const Container = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  position: relative;
  user-select: none;
`;

const HeaderRow = styled.div`
  display: flex;
  position: absolute;
  top: 25%;
  bottom: 0;
  left: 0;
  right: 0;
  justify-content: center;
`;

const HeaderText = styled.div`
  display: flex;
  margin: 0 auto;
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
  margin-left: ${(props) => (props.right ? "auto" : null)};
  @media (${(props) => props.theme.device.tablet}) {
    padding: ${(props) => (props.right ? "0 0 0 10px" : "0 10px 0 0")};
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

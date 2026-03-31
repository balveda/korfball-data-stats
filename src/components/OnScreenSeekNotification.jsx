import React from "react";
import styled, { keyframes } from "styled-components";
import { convertToMinutes } from "../utils/formatText";

const OnScreenSeekNotification = ({ videoState }) => {
  const timeNow = Date.now();
  const seekNotification = videoState.seekNotifications.find(
    (n) =>
      timeNow - n.seekRealTime < 3000 &&
      Math.abs(videoState.playedSeconds - n.seekToTime) < 2
  );

  if (!seekNotification) return null;

  const seekText = seekNotification.seekLabel;

  const seekDifference = Math.ceil(
    seekNotification.seekToTime - seekNotification.seekFromTime
  );
  return (
    <Container left={seekDifference < 0} key={seekNotification.seekRealTime}>
      <NotificationWrapper width={80} height={80} active={true}>
        <Row left={seekDifference < 0}>
          <Text fontSize={32}>{convertToMinutes(seekDifference)}</Text>
        </Row>
        {seekText && (
          <Row>
            <Text>{seekText}</Text>
          </Row>
        )}
      </NotificationWrapper>
    </Container>
  );
};

export default OnScreenSeekNotification;

const fadeOut = keyframes`
  0% {
    opacity: 1;
  }
  90% { opacity: 1;
  }
  100% {
    opacity: 0;
  }
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  opacity: 0.0000001;
  color: white;
  z-index: 100000;
  padding: 10px;
  border-radius: 50%;
  background-color: ${(props) => props.theme.colours.blackOpacity60};
  visibility: visible;
  animation: ${fadeOut} 1s linear;
  transition: visibility 1s linear;
`;

const Row = styled.div`
  display: flex;
  flex-direction: ${(props) => (props.left ? "row" : "row-reverse")};
  width: 100%;
`;

const NotificationWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  margin: auto;
  justify-content: center;
  align-items: center;
  opacity: 0.9;
  cursor: pointer;
`;

const Text = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  justify-content: center;
  font-size: ${(props) => props.fontSize}px;
  margin-left: ${(props) => (props.marginLeft ? `${props.marginLeft}px` : "")};
  margin-right: ${(props) =>
    props.marginRight ? `${props.marginRight}px` : ""};
  text-align: center;
`;

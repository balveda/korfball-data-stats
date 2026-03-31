import React from "react";
import styled from "styled-components";

import { convertToMinutes } from "../utils/formatText";

const MatchLiveStatus = ({ allActions, videoState }) => {
  const lastAction = allActions.length
    ? allActions[allActions.length - 1]
    : null;
  if (!lastAction) return null;
  const relativeTime = lastAction.createdAt - videoState.playedSeconds;
  const lastClockStoppedAction = [...allActions]
    .reverse()
    .find(
      (a) => a.actionType !== "substitution" && a.clockStatus === "clockStopped"
    );
  if (!lastClockStoppedAction) return null;
  let statusText = `live ${convertToMinutes(relativeTime)}`;
  if (relativeTime < 0) {
    switch (lastClockStoppedAction.actionType) {
      case "timeOut":
        statusText = `time out ${convertToMinutes(relativeTime)}`;
        break;
      case "endPeriod":
        switch (lastClockStoppedAction.matchPeriod) {
          case 2:
            statusText = `half time ${convertToMinutes(relativeTime)}`;
            break;
          default:
            statusText = `end period ${convertToMinutes(relativeTime)}`;
        }

        break;
      default:
    }
  }

  return (
    <Container>
      <StatusText>{statusText}</StatusText>
    </Container>
  );
};

export default MatchLiveStatus;

const Container = styled.div`
  display: flex;
  padding: 5px;
  width: 100px;
  font-size: 24px;
  align-items: center;
`;

const StatusText = styled.div`
  display: flex;
  align-items: center;
`;

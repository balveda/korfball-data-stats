import React from "react";
import styled from "styled-components";

import { convertToMinutes } from "../../utils/formatText";
import SpriteIcon from "./SpriteIcon";

const StaticScoreboard = ({ teams, match, actions, videoState }) => {
  const playedSeconds = videoState?.playedSeconds
    ? videoState.playedSeconds
    : 0;
  const countUp = true;

  const lastAction = actions.length ? actions[actions.length - 1] : null;

  const matchPeriodText = lastAction ? lastAction.matchPeriod : "";
  const elapsedTime =
    lastAction &&
    (lastAction.clockStatus === "clockRunning" || !lastAction.clockStatus)
      ? playedSeconds - lastAction.createdAt
      : 0;

  const periodDuration = match.matchDuration / match.matchPeriods;
  const periodTime = countUp
    ? lastAction
      ? lastAction.matchTimeInPeriod + elapsedTime
      : 0
    : lastAction
    ? match.matchDuration / match.matchPeriods -
      (lastAction.matchTimeInPeriod + elapsedTime)
    : match.matchDuration / match.matchPeriods;

  const clockTime = countUp
    ? convertToMinutes(periodTime > 0 ? periodTime : 0)
    : convertToMinutes(
        periodTime < periodDuration ? periodTime : periodDuration
      );

  return (
    <Container>
      <TeamWrapper>
        <SpriteIcon item={teams[0]} height={16} />
        <TeamName>
          {teams[0].teamNameShort ? teams[0].teamNameShort : teams[0].teamName}
        </TeamName>
      </TeamWrapper>
      <Number>
        {lastAction && lastAction.homeScore ? lastAction.homeScore : 0}
      </Number>
      <Number borderLeft>
        {lastAction && lastAction.awayScore ? lastAction.awayScore : 0}
      </Number>
      <TeamWrapper>
        <SpriteIcon item={teams[1]} height={16} />
        <TeamName>
          {teams[1].teamNameShort ? teams[1].teamNameShort : teams[1].teamName}
        </TeamName>
      </TeamWrapper>
      <MatchTime>{clockTime}</MatchTime>
      <Number borderLeft>{matchPeriodText}</Number>
    </Container>
  );
};

export default StaticScoreboard;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  font-size: 16px;
  height: 32px;
  align-items: center;
  padding-left: 5px;
`;

const Number = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2px 7px;
  /* margin: 2px 0; */
  border-left: ${(props) =>
    props.borderLeft ? `1px solid ${props.theme.colours.whiteOpacity5}` : ""};
  height: 18px;
`;

const MatchTime = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2px 7px;
  /* margin: 2px 0; */
  height: 18px;
`;

const TeamWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
`;

const TeamName = styled.span`
  margin-left: 5px;
`;

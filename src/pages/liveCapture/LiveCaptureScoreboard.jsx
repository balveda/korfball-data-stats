import React from "react";
import styled from "styled-components";

import { Timer as ClockRunningIcon } from "@styled-icons/material/Timer";
import { TimerOff as ClockStoppedIcon } from "@styled-icons/material/TimerOff";

import SpriteIcon from "../../components/common/SpriteIcon";
import IconWrapper from "../../components/common/IconWrapper";

import { convertToMinutes } from "../../utils/formatText";

import { PROCESS_WIZZARD_COMMAND } from "../../hooks/wizzardTypes";

const LiveCaptureScoreboard = ({
  teams,
  actions,
  matchTimeSeconds,
  clockRunning,
  newAction,
  match,
  dispatchWizzardState,
}) => {
  const lastAction = actions.length ? actions[actions.length - 1] : null;

  const matchPeriod = lastAction ? lastAction.matchPeriod : "-";

  const clockTime = convertToMinutes(matchTimeSeconds);

  const activePeriods = actions.reduce((acc, val) => {
    if (val.startOfPeriod) return acc + 1;
    if (val.endOfPeriod) {
      return acc - 1;
    } else {
      return acc;
    }
  }, 0);

  const timeToEndOfPeriod = lastAction
    ? match.matchDuration / match.matchPeriods - lastAction.matchTimeInPeriod
    : null;

  const showEndMatchPeriod =
    newAction && activePeriods > 0 && timeToEndOfPeriod < 60;

  const showWarningSection = showEndMatchPeriod;

  return (
    <Container>
      <InnerContainer>
        <ScoreRow accent>
          <TeamsWrapper>
            <TeamWrapper>
              <SpriteIcon item={teams[0]} height={20} />
              <TeamName>{teams[0].teamName}</TeamName>
            </TeamWrapper>
            <Number>
              {lastAction && lastAction.homeScore ? lastAction.homeScore : 0}
            </Number>
            <Number borderLeft>
              {lastAction && lastAction.awayScore ? lastAction.awayScore : 0}
            </Number>
            <TeamWrapper right>
              <TeamName>{teams[1].teamName}</TeamName>
              <SpriteIcon item={teams[1]} height={20} />
            </TeamWrapper>
          </TeamsWrapper>
        </ScoreRow>
        <TimeRow>
          <ClockRunningIconWrapper size={24} active={clockRunning}>
            {clockRunning ? <ClockRunningIcon /> : <ClockStoppedIcon />}
          </ClockRunningIconWrapper>
          <MatchTime>{clockTime}</MatchTime>
          <MatchPeriod borderLeft>{`Period: ${matchPeriod}`}</MatchPeriod>
        </TimeRow>
      </InnerContainer>
      {showWarningSection && (
        <WarningSection>
          {showEndMatchPeriod && (
            <MetaButton
              active
              onClick={() => {
                dispatchWizzardState({
                  type: PROCESS_WIZZARD_COMMAND,
                  payload: {
                    wizzardCommand: "endPeriod",
                    teams,
                    match,
                    allActions: actions,
                    createdAt: Date.now(),
                  },
                });
              }}
            >
              <ButtonText>End Period</ButtonText>
            </MetaButton>
          )}
        </WarningSection>
      )}
    </Container>
  );
};

export default LiveCaptureScoreboard;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 26px;
  align-items: center;
  padding: 10px;
  width: 100%;
  background-color: ${(props) => props.theme.colours.buttonBackground};
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
`;

const ClockRunningIconWrapper = styled(IconWrapper)`
  opacity: ${(props) => (props.active ? 0.8 : 0.4)};
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: ${(props) => props.theme.colours.navBackground};
  padding: 5px;
`;

const TeamsWrapper = styled.div`
  display: flex;
  align-items: center;
  flex-grow: 1;
`;

const ScoreRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  position: relative;
  padding: 10px 5px;
  background-color: ${(props) =>
    props.accent ? props.theme.colours.rowBackgroundAccent : null};
`;

const TimeRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  padding: 10px 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  border-radius: 3px;
  background-color: ${(props) =>
    props.accent ? props.theme.colours.rowBackgroundAccent : null};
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

const MatchPeriod = styled.div`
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
  justify-content: ${(props) => (props.right ? "flex-start" : "flex-end")};
  width: 50%;
`;

const TeamName = styled.span`
  margin: 0 5px;
`;

const WarningSection = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const MetaButton = styled.button`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity60};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    background: ${(props) =>
      props.colour || props.theme.colours.blackOpacity80};
    color: ${(props) => props.textColour || props.theme.colours.whiteOpacity80};
  }
  opacity: ${(props) => (props.active ? 1 : 0.5)};
  &:active {
    transform: translateY(2px);
  }
  color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60};
  background-color: ${(props) =>
    props.colour || props.theme.colours.blackOpacity60};
  cursor: pointer;
  margin-right: 5px;
  margin-left: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
`;

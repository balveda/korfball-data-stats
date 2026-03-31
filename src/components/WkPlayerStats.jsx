import React from "react";
import styled from "styled-components";

import { formatPlayerPitchTime } from "../utils/formatText";

const WkPlayerStats = ({
  goals,
  numberOfMatches,
  started,
  subbedIn,
  subbedOut,
  timeOnPitch,
}) => {
  return (
    <Container>
      <TeamRow accent>
        <StatLabel>Goals</StatLabel>
        <StatValue>{goals}</StatValue>
      </TeamRow>
      <TeamRow>
        <StatLabel>Matches</StatLabel>
        <StatValue>{numberOfMatches}</StatValue>
      </TeamRow>
      <TeamRow accent>
        <StatLabel>Started</StatLabel>
        <StatValue>{`${started} of ${numberOfMatches}`}</StatValue>
      </TeamRow>
      <TeamRow>
        <StatLabel>Subbed in/out</StatLabel>
        <StatValue>{`${subbedIn}/${subbedOut}`}</StatValue>
      </TeamRow>
      <TeamRow accent>
        <StatLabel>Time on pitch</StatLabel>
        <StatValue>{`${formatPlayerPitchTime(timeOnPitch)}`}</StatValue>
      </TeamRow>
    </Container>
  );
};

export default WkPlayerStats;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const StatLabel = styled.div`
  display: flex;
  flex-direction: column;
  width: 50%;
`;

const TeamRow = styled.div`
  display: flex;
  align-items: center;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 10px;
  min-height: 40px;
`;

const StatValue = styled.div`
  display: flex;
  flex-direction: column;
  width: 50%;
  text-align: right;
`;

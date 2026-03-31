import React from "react";
import styled from "styled-components";

import { labelFormats } from "utils/formatText";

const CommentaryTeamStatistics = ({ team }) => {
  const { matches, goals, goalsAgainst, won, lost, winRatio } = team.wkStats;
  return (
    <Container>
      <TeamRow>
        <StatLabel>Matches</StatLabel>
        <StatValue>{matches}</StatValue>
      </TeamRow>
      <TeamRow accent>
        <StatLabel>Goals</StatLabel>
        <StatValue>{goals}</StatValue>
      </TeamRow>
      <TeamRow accent>
        <StatLabel>Conceded</StatLabel>
        <StatValue>{goalsAgainst}</StatValue>
      </TeamRow>
      <TeamRow>
        <StatLabel>Matches won</StatLabel>
        <StatValue>{won}</StatValue>
      </TeamRow>
      <TeamRow accent>
        <StatLabel>Matches lost</StatLabel>
        <StatValue>{lost}</StatValue>
      </TeamRow>
      <TeamRow accent>
        <StatLabel>Win percentage</StatLabel>
        <StatValue>{`${labelFormats.percentage0(winRatio)}`}</StatValue>
      </TeamRow>
    </Container>
  );
};

export default CommentaryTeamStatistics;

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

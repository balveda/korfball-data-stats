/* eslint-disable no-unused-vars */
import React from "react";
import styled from "styled-components";

import SpriteIcon from "./common/SpriteIcon";

import { getUpdatedTeamsWithGenderBreakdown } from "../utils/teamsFunctions";
import { genderedTeamStatTypeObjects } from "../data/statTypeObjects";
import PanelRow from "./common/PanelRow";

const formatGenderStat = (value) => {
  if (Number.isInteger(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const sanitizedValue = value.replace("%", "").trim();
    if (!isNaN(sanitizedValue)) {
      return parseInt(sanitizedValue, 10);
    }
  }
  return 0;
};
const SummaryPanelStatsWithGender = ({ teams, statTypeObjects }) => {
  return statTypeObjects.map((statTypeObject, index) => {
    const statType = statTypeObject.statType;
    const statsObjectType = statTypeObject.statsObjectType;
    const homeMaleStat = formatGenderStat(
      statTypeObject.format(teams[0][statsObjectType].male[statType])
    );
    const homeFemaleStat = formatGenderStat(
      statTypeObject.format(teams[0][statsObjectType].female[statType])
    );
    const awayMaleStat = formatGenderStat(
      statTypeObject.format(teams[1][statsObjectType].male[statType])
    );
    const awayFemaleStat = formatGenderStat(
      statTypeObject.format(teams[1][statsObjectType].female[statType])
    );
    return (
      <StatRow accent={index % 2 === 0} key={`${statsObjectType}${statType}`}>
        <StatLabel>{statTypeObject.statLabel}</StatLabel>
        <StatValue>
          {statTypeObject.format(teams[0].allStats[statType])}
        </StatValue>
        <StatValueGender>{`${homeMaleStat}/${homeFemaleStat}`}</StatValueGender>
        <StatValue>
          {statTypeObject.format(teams[1].allStats[statType])}
        </StatValue>
        <StatValueGender>{`${awayMaleStat}/${awayFemaleStat}`}</StatValueGender>
      </StatRow>
    );
  });
};

const HalfSummaryPanel = ({ updatedTeams, statTypeObjects }) => {
  return (
    <Section>
      <Row borderBottom>
        <StatLabel />
        <StatValue>
          <SpriteIcon item={updatedTeams[0]} height={16} />
          <TeamName>{updatedTeams[0].teamNameShort}</TeamName>
        </StatValue>
        <StatValueGender>M/F</StatValueGender>
        <StatValue>
          <SpriteIcon item={updatedTeams[1]} height={16} />
          <TeamName>{updatedTeams[1].teamNameShort}</TeamName>
        </StatValue>
        <StatValueGender>M/F</StatValueGender>
      </Row>
      <SummaryPanelStatsWithGender
        teams={updatedTeams}
        statTypeObjects={statTypeObjects}
      />
    </Section>
  );
};

const SummaryPanel = ({ actions, teams, players }) => {
  if (!teams?.length) return null;
  const updatedTeams = getUpdatedTeamsWithGenderBreakdown({
    teams,
    actions,
    malePlayerIds: players
      .filter((p) => p.playerGender === "male")
      .map((p) => p.playerId),
    femalePlayerIds: players
      .filter((p) => p.playerGender === "female")
      .map((p) => p.playerId),
  });
  const halfOfTeamStatsObjects = Math.ceil(
    genderedTeamStatTypeObjects.length / 2
  );

  return (
    <Container>
      <SummaryPanelsWrapper>
        {[0, 1].map((index) => {
          return (
            <HalfSummaryPanel
              key={index}
              updatedTeams={updatedTeams}
              showGenderBreakdown={index === 0}
              statTypeObjects={
                index === 0
                  ? genderedTeamStatTypeObjects.slice(0, halfOfTeamStatsObjects)
                  : genderedTeamStatTypeObjects.slice(halfOfTeamStatsObjects)
              }
            />
          );
        })}
      </SummaryPanelsWrapper>
    </Container>
  );
};

export default SummaryPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 12px;
  width: 100%;
  margin: 0 auto;
  justify-content: space-between;
  padding: 0 10px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: 14px;
  }
`;

const SummaryPanelsWrapper = styled.div`
  display: flex;
  padding-top: 8px;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  width: 50%;
  padding: 0 10px;
`;

const StatRow = styled(PanelRow)`
  width: 100%;
  padding-right: 10px;
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  padding: 0 10px;
  justify-content: flex-start;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  align-items: center;
  border: 1px solid transparent;
  border-bottom: ${(props) =>
    props.borderBottom
      ? `1px solid ${props.theme.colours.whiteOpacity10}`
      : "1px solid transparent;"};
  width: 100%;
`;

const StatLabel = styled.div`
  display: flex;
  width: 170px;
  text-transform: uppercase;
  margin-right: auto;
`;

const StatValue = styled.div`
  display: flex;
  width: 70px;
  text-align: right;
  align-items: right;
  justify-content: right;
  padding: 0 2px;
  flex-wrap: nowrap;
`;

const StatValueGender = styled.div`
  display: flex;
  flex-direction: column;
  width: 50px;
  text-align: center;
  padding: 0 2px;
  font-size: 11px;
  opacity: 0.8;
`;

const TeamWrapper = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: flex-end;
`;

const TeamName = styled.div`
  display: flex;
  margin-left: 2px;
`;

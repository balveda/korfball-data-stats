import React from 'react';
import styled from 'styled-components';
import SpriteIcon from './common/SpriteIcon';

import { getEnhancedUpdatedTeams } from '../utils/teamsFunctions';
import { teamsEnhancedStatTypeObjects } from '../data/statTypeObjects';
import PanelRow from './common/PanelRow';

const SummaryPanelStats = ({ teams, statTypeObjects }) => {
  console.log('teams', teams);
  return statTypeObjects.map((statTypeObject, index) => {
    const statType = statTypeObject.statType;
    const renderGenderBreakdown = statTypeObject.hasGenderBreakdown;
    const genderStatType = statTypeObject.genderStatType;
    return (
      <StatRowsWrapper
        accent={index % 2 === 0}
        key={`Scoreboard${statType}`}
        showBorder={renderGenderBreakdown}
      >
        <StatRow showBorderBottom={renderGenderBreakdown}>
          <StatLabel>{statTypeObject.statLabel}</StatLabel>
          <StatValue>{statTypeObject.format(teams[0][statType])}</StatValue>
          <StatValue>{statTypeObject.format(teams[1][statType])}</StatValue>
        </StatRow>
        {renderGenderBreakdown && (
          <>
            <GenderStatRow>
              <StatLabel>Male</StatLabel>
              <GenderStatValue>
                {statTypeObject.format(teams[0][genderStatType].male[statType])}
              </GenderStatValue>
              <GenderStatValue>
                {statTypeObject.format(teams[1][genderStatType].male[statType])}
              </GenderStatValue>
            </GenderStatRow>
            <GenderStatRow>
              <StatLabel>Female</StatLabel>
              <GenderStatValue>
                {statTypeObject.format(
                  teams[0][genderStatType].female[statType],
                )}
              </GenderStatValue>
              <GenderStatValue>
                {statTypeObject.format(
                  teams[1][genderStatType].female[statType],
                )}
              </GenderStatValue>
            </GenderStatRow>
          </>
        )}
      </StatRowsWrapper>
    );
  });
};

const SummaryPanel = ({ updatedTeams, statTypeObjects }) => {
  return (
    <Section>
      <Row borderBottom>
        <StatLabel />
        <StatValue>
          <SpriteIcon item={updatedTeams[0]} height={16} />
          <TeamName>{updatedTeams[0].teamNameShort}</TeamName>
        </StatValue>
        <StatValue>
          <SpriteIcon item={updatedTeams[1]} height={16} />
          <TeamName>{updatedTeams[1].teamNameShort}</TeamName>
        </StatValue>
      </Row>
      <SummaryPanelStats
        teams={updatedTeams}
        statTypeObjects={statTypeObjects}
      />
    </Section>
  );
};

const MatchStatisticsSummaryPanel = ({ actions, teams, players }) => {
  if (!teams?.length) return null;
  const updatedTeams = getEnhancedUpdatedTeams({
    teams,
    actions,
    malePlayerIds: players
      .filter((p) => p.playerGender === 'male')
      .map((p) => p.playerId),
    femalePlayerIds: players
      .filter((p) => p.playerGender === 'female')
      .map((p) => p.playerId),
  });

  return (
    <Container>
      <SummaryPanelsWrapper>
        {[0, 1].map((index) => {
          return (
            <SummaryPanel
              key={index}
              updatedTeams={updatedTeams}
              statTypeObjects={
                index === 0
                  ? teamsEnhancedStatTypeObjects.filter(
                      (o) => o.hasGenderBreakdown || o.showWithGenderBreakdown,
                    )
                  : teamsEnhancedStatTypeObjects.filter(
                      (o) =>
                        !o.hasGenderBreakdown && !o.showWithGenderBreakdown,
                    )
              }
            />
          );
        })}
      </SummaryPanelsWrapper>
    </Container>
  );
};

export default MatchStatisticsSummaryPanel;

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

const StatRowsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 3px;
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
  border-bottom: ${(props) =>
    props.showBorderBottom
      ? `1px solid ${props.theme.colours.whiteOpacity10}`
      : '1px solid transparent'};
`;

const GenderStatRow = styled(PanelRow)`
  width: 100%;
  padding: 0;
  padding-right: 10px;
  padding-left: 40px;
  opacity: 0.8;
  border-bottom: ${(props) =>
    props.showBorderBottom
      ? `1px solid ${props.theme.colours.whiteOpacity10}`
      : '1px solid transparent'};
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  padding: 0 10px;
  justify-content: flex-start;
  cursor: ${(props) => (props.clickable ? 'pointer' : 'default')};
  align-items: center;
  border: 1px solid transparent;
  border-bottom: ${(props) =>
    props.borderBottom
      ? `1px solid ${props.theme.colours.whiteOpacity10}`
      : '1px solid transparent;'};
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
  justify-content: right;
  padding: 0 2px;
  flex-wrap: nowrap;
  align-items: center;
`;

const GenderStatValue = styled.div`
  display: flex;
  width: 70px;
  text-align: right;
  align-items: right;
  justify-content: right;
  flex-wrap: nowrap;
`;

const TeamName = styled.div`
  display: flex;
  margin-left: 5px;
`;

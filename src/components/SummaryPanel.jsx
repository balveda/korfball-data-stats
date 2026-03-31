import React from "react";
import styled from "styled-components";

import SpriteIcon from "./common/SpriteIcon";

import { getUpdatedTeams } from "../utils/teamsFunctions";
import { teamsStatTypeObjects } from "../data/statTypeObjects";
import CustomScrollContainer from "./common/CustomScrollContainer";
import PanelRow from "./common/PanelRow";

const SummaryPanelStats = ({ teams }) => {
  return teamsStatTypeObjects.map((statTypeObject, index) => {
    const statType = statTypeObject.statType;
    if (
      statTypeObject.display.check({ team: teams[0] }) ||
      statTypeObject.display.check({ team: teams[1] })
    ) {
      return (
        <PanelRow accent={index % 2 === 0} key={`Scoreboard${statType}`}>
          <StatLabel>{statTypeObject.statLabel}</StatLabel>
          <StatValue data-test-id={`${statType}-home`}>
            {statTypeObject.display.check({ team: teams[0] })
              ? statTypeObject.format(teams[0][statType])
              : null}
          </StatValue>
          <StatValue data-test-id={`${statType}-away`}>
            {statTypeObject.display.check({ team: teams[1] })
              ? statTypeObject.format(teams[1][statType])
              : null}
          </StatValue>
        </PanelRow>
      );
    } else {
      return null;
    }
  });
};

const SummaryPanel = ({ actions, teams, showHeader, noScroll = false }) => {
  if (!teams?.length) return null;
  const updatedTeams = getUpdatedTeams({ teams, actions });
  return (
    <Container>
      <Row borderBottom>
        {showHeader ? <HeaderText>Summary</HeaderText> : <StatLabel />}
        <StatValue>
          <TeamWrapper>
            <SpriteIcon item={updatedTeams[0]} height={18} />
            <TeamName>{updatedTeams[0].teamNameShort}</TeamName>
          </TeamWrapper>
        </StatValue>
        <StatValue>
          <TeamWrapper>
            <SpriteIcon item={updatedTeams[1]} height={18} />
            <TeamName>{updatedTeams[1].teamNameShort}</TeamName>
          </TeamWrapper>
        </StatValue>
      </Row>

      <CustomScrollContainer noScroll={noScroll}>
        <SummaryPanelStats teams={updatedTeams} />
      </CustomScrollContainer>
    </Container>
  );
};

export default SummaryPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
  flex-grow: 1;
  margin: 0 auto;
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  margin: 1px;
  padding: 10px;
  justify-content: flex-start;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  align-items: center;
  border: 1px solid transparent;
  border-bottom: ${(props) =>
    props.borderBottom
      ? `1px solid ${props.theme.colours.whiteOpacity10}`
      : "1px solid transparent;"};
  min-height: 50px;
`;

const HeaderText = styled.div`
  display: flex;
  font-size: 22px;
  width: 180px;
`;

const StatLabel = styled.div`
  display: flex;
  width: 180px;
  text-transform: uppercase;
`;

const StatValue = styled.div`
  display: flex;
  flex-direction: column;
  width: 100px;
  text-align: right;
  align-items: right;
  justify-content: right;
`;

const TeamWrapper = styled.div`
  display: flex;
  width: 100%;
  justify-content: flex-end;
  align-items: center;
`;

const TeamName = styled.span`
  margin-left: 5px;
`;

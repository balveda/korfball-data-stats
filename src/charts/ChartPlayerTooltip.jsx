import React from "react";
import styled from "styled-components";

import SpriteIcon from "../components/common/SpriteIcon";

const ChartPlayerTooltip = ({
  player,
  competitions,
  teams,
  dataAttributes,
}) => {
  const competition = competitions
    ? competitions.find((c) => c.competitionId === player.competitionId)
    : null;
  const team = teams.find((t) => t.wkTeamId === player.wkTeamId);
  return (
    <Container
      left={player.tooltipX}
      top={player.tooltipY}
      colour={player.colour}
    >
      <Row>
        <SpriteIcon item={team} height={18} marginLeft={2} />
        <PlayerName>{player.playerName}</PlayerName>
        <TeamName>{team.teamName}</TeamName>
        {competition && <SpriteIcon item={competition} height={18} />}
      </Row>
      {dataAttributes.map((dataAttribute, index) => {
        if (isNaN(player[dataAttribute.dataAttribute])) return null;
        return (
          <Row key={dataAttribute.dataAttribute} stripe={index % 2 === 0}>
            <StatLabel>{dataAttribute.label}</StatLabel>
            <StatValue>
              {dataAttribute.valueFormat(player[dataAttribute.dataAttribute])}
            </StatValue>
          </Row>
        );
      })}
    </Container>
  );
};

export default ChartPlayerTooltip;

const Container = styled.div`
  position: absolute;
  display: flex;
  flex-direction: column;
  font-size: 12px;
  color: white;
  top: ${(props) => props.top}px;
  left: ${(props) => props.left}px;
  background-color: ${(props) => props.colour};
  align-items: center;
  min-width: 220px;
  z-index: 2000;
`;

const PlayerName = styled.div`
  display: flex;
  flex-direction: row;
  padding: 3px;
  align-items: center;
`;

const TeamName = styled.div`
  display: flex;
  flex-direction: row;
  padding: 3px;
  align-items: center;
  margin-right: auto;
`;

const Row = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
  align-items: center;
  background-color: ${(props) =>
    props.stripe ? props.theme.colours.whiteOpacity5 : ""};
`;

const StatLabel = styled.div`
  display: flex;
  width: 70%;
`;
const StatValue = styled.div`
  display: flex;
  width: 30%;
  justify-content: flex-end;
`;

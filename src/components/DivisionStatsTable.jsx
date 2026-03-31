import React from "react";
import styled from "styled-components";

import PanelRow from "./common/PanelRow";

import { divisionStatTypeObjects } from "../data/statTypeObjects";

const DivisionTable = ({ division, teams }) => {
  if (!division) return null;

  const team = teams.find((t) => t.teamId === division.teamId);

  return (
    <Container>
      {divisionStatTypeObjects.map((statTypeObject, index) => {
        const statType = statTypeObject.statType;
        return (
          statTypeObject.display.check({ team }) && (
            <PanelRow key={`divisionStats${statType}`} accent={index % 2 === 0}>
              <StatLabel> {statTypeObject.statLabel}</StatLabel>
              <StatRight>{statTypeObject.format(division[statType])}</StatRight>
            </PanelRow>
          )
        );
      })}
    </Container>
  );
};

export default DivisionTable;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
`;

const StatLabel = styled.div`
  display: flex;
  flex-wrap: nowrap;
  text-transform: uppercase;
`;

const StatRight = styled.div`
  display: flex;
  margin-left: auto;
  width: 100px;
  justify-content: flex-end;
  padding-right: 10px;
`;

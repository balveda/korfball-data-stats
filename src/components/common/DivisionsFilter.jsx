import React from "react";
import styled from "styled-components";

import { DivisionToken } from "./Tokens";

const DivisionsFilter = ({ divisionsFilter, setDivisionsFilter, teams }) => {
  if (!divisionsFilter) return null;
  return (
    <Container>
      {[
        {
          divisionLabel: "homeA",
          teamId: teams[0].teamId,
        },
        { divisionLabel: "homeD", teamId: teams[0].teamId },
        { divisionLabel: "awayA", teamId: teams[1].teamId },
        { divisionLabel: "awayD", teamId: teams[1].teamId },
      ].map((division) => {
        return (
          <FilterItem
            key={division.divisionLabel}
            active={divisionsFilter.includes(division.divisionLabel)}
            onClick={() => setDivisionsFilter(division.divisionLabel)}
          >
            <DivisionToken
              short={true}
              divisionLabel={division.divisionLabel}
              team={teams.find((t) => t.teamId === division.teamId)}
            />
          </FilterItem>
        );
      })}
    </Container>
  );
};

export default DivisionsFilter;

const Container = styled.div`
  display: flex;
  flex-wrap: wrap;
`;

const FilterItem = styled.div`
  display: flex;
  text-align: center;
  align-content: center;
  justify-content: center;
  font-size: 14px;
  user-select: none;
  margin: 5px;
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.colours.whiteOpacity60}`
      : "1px solid transparent"};
  cursor: pointer;
  color: ${(props) =>
    props.active
      ? props.theme.colours.tabHeaderColourActive
      : props.theme.colours.tabHeaderColour};
  &:hover {
    color: ${(props) =>
      props.active
        ? props.theme.colours.tabHeadedColourActive
        : props.theme.colours.tabHeaderColourHover};
    border: ${(props) =>
      props.active
        ? `1px solid ${props.theme.colours.whiteOpacity60}`
        : `1px solid ${props.theme.colours.whiteOpacity20}`};
  }
  border-radius: 5px;
  opacity: ${(props) => (props.active ? 1 : 0.5)};
  padding: 5px 5px 5px 1px;
`;

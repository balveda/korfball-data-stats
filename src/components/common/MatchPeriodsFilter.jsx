import React from "react";
import styled from "styled-components";

import { FilterList as FilterIcon } from "@styled-icons/material/FilterList";
import IconWrapper from "./IconWrapper";

export default function MatchPeriodsFilter({
  matchPeriods,
  setMatchPeriodObjects,
}) {
  if (!matchPeriods) return null;

  const handleClick = (matchPeriodObject) => {
    const numerOfActiveDivisions = matchPeriods.reduce((acc, val) => {
      return val.active ? acc + 1 : acc;
    }, 0);
    const thisMatchPeriodActive = matchPeriods.reduce((acc, val) => {
      return val.matchPeriodId === matchPeriodObject.matchPeriodId && val.active
        ? acc + 1
        : acc;
    }, 0);
    if (numerOfActiveDivisions === 1 && thisMatchPeriodActive) {
      const newMatchPeriods = [...matchPeriods].map((l) => {
        l.active = true;
        return l;
      });
      setMatchPeriodObjects(newMatchPeriods);
    } else {
      setMatchPeriodObjects(
        [...matchPeriods].map((l) => {
          if (l.matchPeriodId === matchPeriodObject.matchPeriodId) {
            l.active = !l.active;
          }
          return l;
        })
      );
    }
  };

  return (
    <Container>
      <IconWrapper size={22}>
        <FilterIcon />
      </IconWrapper>
      {matchPeriods.map((matchPeriod) => {
        return (
          <FilterItem
            active={matchPeriod.active}
            onClick={() => handleClick(matchPeriod)}
            key={matchPeriod.matchPeriodId}
          >
            <Text>{matchPeriod.label}</Text>
          </FilterItem>
        );
      })}
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  padding: 3px;
  font-size: 16px;
  user-select: none;
  justify-content: flex-start;
  flex-wrap: wrap;
  align-items: center;
  margin-bottom: 5px;
`;

const FilterItem = styled.div`
  display: flex;
  text-align: center;
  align-content: center;
  justify-content: center;
  align-items: center;
  user-select: none;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  cursor: pointer;
  color: white;
  background-color: ${(props) => props.colour};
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
  padding: 5px 5px 5px 5px;
  margin-right: 5px;
`;

const Text = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  user-select: none;
`;

import React from "react";
import styled from "styled-components";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

const MatchTimeRange = ({ actions, match, setFilteredMatchTime }) => {
  const maxActionsTime = actions.reduce((acc, val) => {
    return val.matchTime > acc ? val.matchTime : acc;
  }, 0);
  const maxMatchTime =
    maxActionsTime > match.gameLength ? maxActionsTime : match.gameLength;
  const marks = {};

  return (
    <Container>
      <DescriptionText>Match time</DescriptionText>
      <Slider
        range
        min={0}
        max={maxMatchTime}
        marks={marks}
        defaultValue={maxActionsTime}
        step={1}
        onChange={(range) => setFilteredMatchTime(range)}
      />
    </Container>
  );
};

export default MatchTimeRange;

const Container = styled.div`
  display: flex;
  width: 100%;
  padding: 5px 15px 5px 5px;
  margin-bottom: 10px;
`;

const DescriptionText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 15px;
  margin-left: 5px;
  opacity: 0.8;
  width: 300px;
`;

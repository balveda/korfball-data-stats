import React from "react";
import styled from "styled-components";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

const KlDivisionsRangeFilter = ({
  filterNumberOfAttacks,
  setFilterNumberOfAttacks,
}) => {
  const marks = {};

  [0, 50, 100, 150, 200].forEach((n) => (marks[n] = n));
  return (
    <Container>
      <DescriptionText>Min attacks</DescriptionText>
      <Value>{filterNumberOfAttacks}</Value>
      <SliderWrapper>
        <Slider
          min={0}
          max={200}
          marks={marks}
          defaultValue={filterNumberOfAttacks}
          step={10}
          onChange={(value) => setFilterNumberOfAttacks(value > 9 ? value : 10)}
          included={true}
          trackStyle={{ backgroundColor: "#abe2fb" }}
          railStyle={{ backgroundColor: "white" }}
        />
      </SliderWrapper>
    </Container>
  );
};

export default KlDivisionsRangeFilter;

const Container = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
  font-size: 10px;
`;

const SliderWrapper = styled.div`
  display: flex;
  margin-top: 5px;
  width: 100%;
`;

const DescriptionText = styled.div`
  display: flex;
  flex-direction: row;
  margin-left: 5px;
  opacity: 0.8;
  text-wrap: nowrap;
  text-transform: uppercase;
`;

const Value = styled.div`
  display: flex;
  width: 30px;
  justify-content: right;
  margin-right: 10px;
`;

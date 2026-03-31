import React from "react";
import styled from "styled-components";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

const SecondsPositiveSliderInput = ({
  navigationOffset,
  setNavigationOffset,
  min,
  max,
}) => {
  const zeroToTen = {
    0: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
      label: `0s`,
    },
    10: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
      label: `10s`,
    },
  };
  const fiveToFifteen = {
    5: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
      label: `5s`,
    },
    15: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
      label: `15s`,
    },
  };

  return (
    <Container>
      <Slider
        min={min}
        max={max}
        marks={min === 5 ? fiveToFifteen : zeroToTen}
        defaultValue={navigationOffset}
        step={1}
        onChange={(value) => setNavigationOffset(value)}
        included={true}
        railStyle={{ backgroundColor: "white" }}
        trackStyle={{ backgroundColor: "#abe2fb" }}
      />
    </Container>
  );
};

export default SecondsPositiveSliderInput;

const Container = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
`;

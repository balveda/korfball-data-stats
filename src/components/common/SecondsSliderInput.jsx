import React from "react";
import styled from "styled-components";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

const SecondsSliderInput = ({ navigationOffset, setNavigationOffset }) => {
  const beforeMarks = {
    "-10": {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
      label: "10s",
    },
    "-5": {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
      label: "5s",
    },
    0: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
      label: "0",
    },
  };

  return (
    <Container>
      <Slider
        min={-10}
        max={0}
        marks={beforeMarks}
        defaultValue={-navigationOffset}
        step={1}
        onChange={(value) => setNavigationOffset(-value)}
        included={true}
        railStyle={{ backgroundColor: "#abe2fb" }}
        trackStyle={{ backgroundColor: "white" }}
      />
    </Container>
  );
};

export default SecondsSliderInput;

const Container = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
`;

import React from "react";
import styled from "styled-components";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

const VideoShortRangeInput = ({ action, handleInputChange }) => {
  const beforeMarks = {
    "-5": {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
    },
    "-4": {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
    },
    "-3": {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
    },
    "-2": {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
    },
    0: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
    },
  };

  const afterMarks = {
    0: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
    },
    1: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
    },
    2: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
    },
    3: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
    },
    4: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
    },
    5: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
    },
  };

  const { offsetBefore, offsetAfter } = action;

  const onChangeBefore = (value) => {
    handleInputChange({ type: "before", value: -value });
  };

  const onChangeAfter = (value) => {
    handleInputChange({ type: "after", value });
  };

  return (
    <Container>
      <LeftWrapper>
        <RangeTitle>{`before ${offsetBefore}s`}</RangeTitle>
        <Slider
          min={-5}
          max={0}
          marks={beforeMarks}
          defaultValue={-offsetBefore}
          step={0.1}
          onChange={onChangeBefore}
          included={true}
          railStyle={{ backgroundColor: "#a80722" }}
          trackStyle={{ backgroundColor: "white" }}
        />
      </LeftWrapper>
      <Spacer />
      <RightWrapper>
        <RangeTitle>{`after ${offsetAfter}s`}</RangeTitle>
        <Slider
          min={1}
          max={5}
          marks={afterMarks}
          defaultValue={offsetAfter}
          step={0.1}
          onChange={onChangeAfter}
          included={true}
          railStyle={{ backgroundColor: "white" }}
          trackStyle={{ backgroundColor: "#a80722" }}
        />
      </RightWrapper>
    </Container>
  );
};

export default VideoShortRangeInput;

const Container = styled.div`
  display: flex;
  width: 100%;
  margin-bottom: 5px;
  padding-left: 5px;
  padding-bottom: 10px;
  height: 50px;
  align-items: center;
`;

const LeftWrapper = styled.div`
  display: flex;
  width: 50%;
  flex-direction: column;
  border-right: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
`;

const RightWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 50%;
`;

const RangeTitle = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  align-items: center;
  justify-content: center;
  margin-bottom: 3px;
  white-space: nowrap;
`;

const Spacer = styled.div`
  display: flex;
  border-bottom: 4px solid #a80722;
  width: 10%;
  height: 100%;
  margin-bottom: 6px;
`;

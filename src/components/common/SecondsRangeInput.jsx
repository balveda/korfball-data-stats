import React from "react";
import styled from "styled-components";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

import {
  SET_BEFORE_PLAYLIST,
  SET_AFTER_PLAYLIST,
} from "../../hooks/playlistTypes";

const SecondsRangeInputs = ({
  offsetBefore,
  offsetAfter,
  dispatchPlaylistState,
  setOffset,
}) => {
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

  const afterMarks = {
    1: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
      label: "1s",
    },
    3: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
      label: "3s",
    },
    5: {
      style: {
        fontSize: "14px",
        color: "#fff",
      },
      label: "5s",
    },
  };

  function setOffsetBefore(value) {
    if (setOffset) {
      setOffset({ offsetBefore: -value, offsetAfter });
    } else {
      dispatchPlaylistState({
        type: SET_BEFORE_PLAYLIST,
        payload: { value: -value },
      });
    }
  }

  function setOffsetAfter(value) {
    if (setOffset) {
      setOffset({ offsetAfter: value, offsetBefore });
    } else {
      dispatchPlaylistState({ type: SET_AFTER_PLAYLIST, payload: { value } });
    }
  }
  return (
    <Container>
      <LeftWrapper>
        <RangeTitle>{`before ${offsetBefore}s`}</RangeTitle>
        <Slider
          min={-10}
          max={0}
          marks={beforeMarks}
          defaultValue={-offsetBefore}
          step={1}
          onChange={setOffsetBefore}
          included={true}
          railStyle={{ backgroundColor: "#abe2fb" }}
          trackStyle={{ backgroundColor: "white" }}
        />
      </LeftWrapper>
      <RightWrapper>
        <RangeTitle>{`after ${offsetAfter}s`}</RangeTitle>
        <Slider
          min={1}
          max={5}
          marks={afterMarks}
          defaultValue={offsetAfter}
          step={1}
          onChange={setOffsetAfter}
          included={true}
        />
      </RightWrapper>
    </Container>
  );
};

export default SecondsRangeInputs;

const Container = styled.div`
  display: flex;
  width: 100%;
  padding: 5px 15px 5px 5px;
`;

const LeftWrapper = styled.div`
  display: flex;
  width: 66%;
  flex-direction: column;
  margin-right: 7%;
`;

const RightWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 27%;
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

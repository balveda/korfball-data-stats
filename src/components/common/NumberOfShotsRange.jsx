import React from "react";
import styled from "styled-components";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";

import { SET_NUMBER_OF_SHOTS_RANGE } from "../../hooks/playlistObjectTypes";

const getRangeDescription = (min, max, maxShots) => {
  if (min === max) {
    if (min === 0) {
      return "no shots";
    } else {
      return `${min} ${min === 1 ? ` shot` : ` shots`}`;
    }
  } else {
    return `${min} - ${max < maxShots ? max : maxShots}  shots`;
  }
};

const NumberOfShotsRange = ({
  playlistObject,
  handleDispatchPlaylistObject,
  maxShots,
}) => {
  const { minShotsInRange, maxShotsInRange } = playlistObject;
  const marks = {};

  Array.from(Array(maxShots + 1).keys()).forEach((n) => (marks[n] = n));
  return (
    <Container>
      <DescriptionText>{`attacks with ${getRangeDescription(
        minShotsInRange,
        maxShotsInRange,
        maxShots
      )}`}</DescriptionText>
      <Slider
        range
        min={0}
        max={maxShots}
        marks={marks}
        defaultValue={[
          minShotsInRange,
          maxShotsInRange < maxShots ? maxShotsInRange : maxShots,
        ]}
        step={1}
        onChange={(range) =>
          handleDispatchPlaylistObject({
            type: SET_NUMBER_OF_SHOTS_RANGE,
            payload: { value: range },
          })
        }
      />
    </Container>
  );
};

export default NumberOfShotsRange;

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

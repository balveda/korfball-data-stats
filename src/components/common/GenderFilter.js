import React from "react";
import styled from "styled-components";

import CustomIcon from "./CustomIcon";

const GenderFilter = ({ currentGenderFilter, handleSetGenderFilter }) => {
  return (
    <Container>
      <CustomIcon iconType="filterIcon" size={12} />
      {["male", "female"].map((gender) => {
        return (
          <MetaButton
            key={gender}
            active={!currentGenderFilter || currentGenderFilter === gender}
            onClick={() => handleSetGenderFilter(gender)}
          >
            {gender}
          </MetaButton>
        );
      })}
    </Container>
  );
};

export default GenderFilter;

const Container = styled.div`
  display: flex;
  align-items: center;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;

  &:hover {
    border: 1px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    transform: ${(props) => (props.active ? null : "translateY(2px)")};
  }
  cursor: pointer;
  border-radius: 4px;
  margin: 2px;
  padding: 5px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : "1px solid transparent"};
  user-select: none;
  text-wrap: nowrap;
`;

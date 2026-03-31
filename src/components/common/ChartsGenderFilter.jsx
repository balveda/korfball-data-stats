import React from "react";
import styled from "styled-components";

import { FilterList as FilterIcon } from "@styled-icons/material/FilterList";
import CustomIcon from "./CustomIcon";

const GenderFilter = ({
  filteredGender,
  handleSetGenderFilter,
  hoveredGender,
  setHoveredGender,
  iconHeight = 36,
}) => {
  return (
    <Container>
      <FilterIconWrapper size={22}>
        <FilterIcon />
      </FilterIconWrapper>
      <CustomIcon
        iconType="male"
        fill="white"
        height={iconHeight * 1.05} // male icon is a bit smaller, need to replace
        width={(iconHeight * 1.05) / 2}
        cursor="pointer"
        opacity={filteredGender ? (filteredGender === "male" ? 0.9 : 0.6) : 0.9}
        onMouseEnter={() => {
          if (setHoveredGender && !filteredGender && hoveredGender !== "male") {
            setHoveredGender("male");
          }
        }}
        onClick={() => {
          handleSetGenderFilter("male");
        }}
        onMouseLeave={() => (setHoveredGender ? setHoveredGender(null) : null)}
      />
      <CustomIcon
        iconType="female"
        height={iconHeight}
        width={iconHeight / 2}
        fill="white"
        cursor="pointer"
        opacity={
          filteredGender ? (filteredGender === "female" ? 0.9 : 0.6) : 0.9
        }
        onMouseEnter={() => {
          if (
            setHoveredGender &&
            !filteredGender &&
            hoveredGender !== "female"
          ) {
            setHoveredGender("female");
          }
        }}
        onClick={() => {
          handleSetGenderFilter("female");
        }}
        onMouseLeave={() => (setHoveredGender ? setHoveredGender(null) : null)}
      />
    </Container>
  );
};

export default GenderFilter;

const Container = styled.div`
  display: flex;
  margin-left: auto;
`;

const FilterIconWrapper = styled.svg`
  display: flex;
  cursor: default;
  height: 22px;
  width: 22px;
  margin: 2px;
  padding: 2px;
  opacity: 0.8;
`;

import React from "react";
import styled from "styled-components";

import { Sort } from "@styled-icons/material/Sort";

const CommentaryConfigPlayerSort = ({
  playersSortObjects,
  currentPlayersSortObject,
  handleChangeCurrentPlayersSortObject,
}) => {
  return (
    <Container>
      <SortIcon />
      <OptionLabel>Sort players by:</OptionLabel>
      <MetaButton
        active={currentPlayersSortObject.sortId === 1}
        onClick={() =>
          handleChangeCurrentPlayersSortObject(playersSortObjects[0])
        }
      >
        Gender
      </MetaButton>
      <MetaButton
        active={currentPlayersSortObject.sortId === 2}
        onClick={() =>
          handleChangeCurrentPlayersSortObject(playersSortObjects[1])
        }
      >
        Number
      </MetaButton>
    </Container>
  );
};

export default CommentaryConfigPlayerSort;

const Container = styled.div`
  display: flex;
  width: 100%;
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
  padding: 0;
  align-items: center;
`;

const OptionLabel = styled.div`
  display: flex;
  align-items: center;
  width: 50%;
  margin: 0 auto 0 10px;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 2px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  height: 28px;
  padding: 4px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `2px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : "2px solid transparent"};
  user-select: none;
`;

const SortIcon = styled(Sort)`
  align-item: left;
  height: 36px;
  margin-left: 10px;
  width: 32px;
  height: 32px;
`;

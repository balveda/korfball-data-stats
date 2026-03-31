import React from "react";
import styled from "styled-components";
import { CustomPicker, SketchPicker } from "react-color";

import { useUiState } from "../../context/UiContext";

import { KeyboardArrowLeft as PreviousIcon } from "@styled-icons/material/KeyboardArrowLeft";
import { KeyboardArrowRight as NextIcon } from "@styled-icons/material/KeyboardArrowRight";
import { Close as CloseIcon } from "@styled-icons/material/Close";

import SpriteIcon from "./SpriteIcon";
import IconWrapper from "./IconWrapper";

const defaultColours = [
  "aqua",
  "black",
  "blue",
  "fuchsia",
  "gray",
  "green",
  "lime",
  "maroon",
  "navy",
  "olive",
  "purple",
  "red",
  "silver",
  "teal",
  "white",
  "yellow",
];

const TeamColorPicker = ({
  team,
  handleChangeColour,
  colorType,
  closeColorPicker,
  handleNextColorTarget,
  handlePreviousColorTarget,
}) => {
  const uiState = useUiState();
  const styleObject = uiState.commentaryStyles[0];
  const previousColours = team.previousColours
    ? Array.isArray(team.previousColours)
      ? team.previousColours
      : Array.isArray(team.previousColours.colour) &&
        Array.isArray(team.previousColours.textColour)
      ? team.previousColours.colour
          .concat(team.previousColours.textColour)
          .slice(0, 2)
      : []
    : [];

  return (
    <Container>
      <Row>
        <TeamWrapper
          backgroundColour={team[styleObject.teamBackground]}
          textColour={team[styleObject.teamText]}
        >
          <SpriteIcon item={team} height={20} />
          <Text>{team.teamNameShort ? team.teamNameShort : team.teamName}</Text>
        </TeamWrapper>
      </Row>
      <CloseIconWrapper size={30} onClick={() => closeColorPicker()}>
        <CloseIcon />
      </CloseIconWrapper>
      <Row>
        <Text>
          {`${colorType === "colour" ? "main colour" : "secondary colour"}`}
        </Text>
      </Row>
      <SketchPicker
        color={team[colorType]}
        onChange={handleChangeColour}
        disableAlpha={true}
        presetColors={
          team && team.previousColours
            ? [...defaultColours, ...previousColours].reduce((acc, val) => {
                if (!acc.includes(val)) {
                  acc.push(val);
                }
                return acc;
              }, [])
            : defaultColours
        }
      />
      <Row>
        <MetaButton onClick={handlePreviousColorTarget}>
          <IconWrapper size={16}>
            <PreviousIcon />
          </IconWrapper>
          <ButtonText>Previous</ButtonText>
        </MetaButton>
        <MetaButton onClick={handleNextColorTarget}>
          <IconWrapper size={16}>
            <NextIcon />
          </IconWrapper>
          <ButtonText>Next</ButtonText>
        </MetaButton>
      </Row>
    </Container>
  );
};

export default CustomPicker(TeamColorPicker);

const Container = styled.div`
  display: flex;
  flex-direction: column;
  background-color: ${(props) => props.theme.colours.modalContainerBackground};
  border: 1px solid ${(props) => props.theme.colours.headerBottomLine};
  border-radius: 5px;
`;

const Row = styled.div`
  display: flex;
  padding: 5px;
  align-items: center;
`;

const Text = styled.div`
  display: flex;
  align-items: center;
  user-select: none;
  margin-left: 5px;
`;

const CloseIconWrapper = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  cursor: pointer;
  height: ${(props) => (props.size ? `${props.size}px` : "14px")};
  width: ${(props) => (props.size ? `${props.size}px` : "14px")};
  margin: 2px;
  padding: 2px;
  background-color: ${(props) => (props.active ? "gray" : "")};
`;

const TeamWrapper = styled.div`
  display: flex;
  background-color: ${(props) => props.backgroundColour};
  color: ${(props) => props.textColour};
  padding: 5px;
  border-radius: 3px;
  align-items: center;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border: 1px solid transparent;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
`;

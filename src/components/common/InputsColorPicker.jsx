import React from "react";
import styled from "styled-components";
import { CustomPicker, SketchPicker } from "react-color";

import { Close as CloseIcon } from "@styled-icons/material/Close";

const defaultColours = [
  "aqua",
  " black",
  " blue",
  " fuchsia",
  " gray",
  " green",
  " lime",
  " maroon",
  " navy",
  " olive",
  " purple",
  " red",
  " silver",
  " teal",
  " white",
  " yellow",
];

const InputsColorPicker = ({
  handleChangeColour,
  closeColorPicker,
  colorPickerState,
}) => {
  const { colorType } = colorPickerState;
  return (
    <Container>
      <CloseIconWrapper size={30} onClick={() => closeColorPicker()}>
        <CloseIcon />
      </CloseIconWrapper>
      <Row>
        <Text>Inputs</Text>
      </Row>
      <SketchPicker
        color={colorPickerState[colorType]}
        onChange={(newColor) => handleChangeColour(newColor)}
        disableAlpha={true}
        presetColors={defaultColours}
      />
    </Container>
  );
};

export default CustomPicker(InputsColorPicker);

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

import React, { useState } from "react";
import styled from "styled-components";

import InputsColorPicker from "./common/InputsColorPicker";

import { SET_INPUTS_COLOURS } from "./../hooks/matchCaptureLocalDataTypes";

const ConfigTeamColours = ({ localData, dispatchLocalData }) => {
  const [colorPickerState, setColorPickerState] = useState({
    inputsBackgroundColour: localData.inputsBackgroundColour,
    inputsTextColour: localData.inputsTextColour,
    colorType: "inputsTextColour",
    visible: false,
  });

  if (!localData) return null;
  const openColorPicker = (colorType) => {
    setColorPickerState((state) => {
      return {
        ...state,
        colorType,
        visible: true,
      };
    });
  };

  const handleChangeColour = (newColor) => {
    const { colorType } = colorPickerState;
    const newColorsObject = {
      inputsBackgroundColour:
        colorType === "inputsBackgroundColour"
          ? newColor.hex
          : inputsBackgroundColour,
      inputsTextColour:
        colorType === "inputsTextColour" ? newColor.hex : inputsTextColour,
    };
    setColorPickerState((state) => {
      return { ...state, ...newColorsObject };
    });
    dispatchLocalData({
      type: SET_INPUTS_COLOURS,
      payload: newColorsObject,
    });
  };

  const closeColorPicker = () => {
    setColorPickerState((state) => {
      return { ...state, visible: false };
    });
  };

  const { inputsBackgroundColour, inputsTextColour, visible } =
    colorPickerState;

  return (
    <Container>
      <Section>
        <TeamWrapper
          colour={inputsBackgroundColour}
          textColour={inputsTextColour}
        >
          <TeamName
            colour={inputsBackgroundColour}
            textColour={inputsTextColour}
          >
            Inputs:
          </TeamName>
        </TeamWrapper>
        <ColourTagSection>
          <ColourTag
            colour={inputsBackgroundColour}
            onClick={() => openColorPicker("inputsBackgroundColour")}
          />
        </ColourTagSection>
        <ColourTagSection>
          <ColourTag
            colour={inputsTextColour}
            onClick={() => openColorPicker("inputsTextColour")}
          />
        </ColourTagSection>
      </Section>

      {visible && (
        <ColorPickerContainer>
          <CoverClickDiv onClick={closeColorPicker} />
          <PickerWrapper>
            <InputsColorPicker
              closeColorPicker={closeColorPicker}
              handleChangeColour={handleChangeColour}
              colorPickerState={colorPickerState}
            />
          </PickerWrapper>
        </ColorPickerContainer>
      )}
    </Container>
  );
};

export default ConfigTeamColours;

const Container = styled.div`
  display: flex;
  margin: 0 5px 6px 5px;
  border-radius: 5px;
  width: 100%;
`;

const CoverClickDiv = styled.div`
  position: fixed;
  top: 0px;
  right: 0px;
  bottom: 0px;
  left: 0px;
  z-index: 1000;
`;

const TeamName = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  padding: 2px;
  margin: 2px 5px;
  white-space: nowrap;
`;

const ColorPickerContainer = styled.div`
  position: absolute;
  top: 100px;
  left: 100px;
`;

const Section = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 5px 5px;
`;

const TeamWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  color: ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  border-radius: 5px;
  padding: 0 5px;
  width: 78px;
  font-size: 14px;
`;

const PickerWrapper = styled.div`
  position: absolute;
  z-index: 3000;
`;

const ColourTag = styled.div`
  width: 32px;
  height: 32px;
  margin-left: 10px;
  background-color: ${(props) => props.colour};
  border-radius: 5px;
  cursor: pointer;
`;

const ColourTagSection = styled.div`
  display: flex;
  flex-direction: row;
`;

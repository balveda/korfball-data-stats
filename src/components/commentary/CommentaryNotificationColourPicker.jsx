import React, { useState } from "react";
import styled from "styled-components";

import InputsColorPicker from "../common/InputsColorPicker";

import { SET_NOTIFICATION_COLOURS } from "../../hooks/commentary/commentaryDataTypes";

const CommentaryNotificationColourPicker = ({
  commentaryData,
  dispatchCommentaryData,
}) => {
  const [colorPickerState, setColorPickerState] = useState({
    notificationBackgroundColour: commentaryData.notificationBackgroundColour,
    notificationTextColour: commentaryData.notificationTextColour,
  });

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
      notificationBackgroundColour:
        colorType === "notificationBackgroundColour"
          ? newColor.hex
          : notificationBackgroundColour,
      notificationTextColour:
        colorType === "notificationTextColour"
          ? newColor.hex
          : notificationTextColour,
    };
    setColorPickerState((state) => {
      return { ...state, ...newColorsObject };
    });
    dispatchCommentaryData({
      type: SET_NOTIFICATION_COLOURS,
      payload: newColorsObject,
    });
  };

  const closeColorPicker = () => {
    setColorPickerState((state) => {
      return { ...state, visible: false };
    });
  };

  const { notificationBackgroundColour, notificationTextColour, visible } =
    colorPickerState;

  return (
    <Container>
      <Section>
        <Label
          textColour={notificationTextColour}
          backgroundColour={notificationBackgroundColour}
        >
          Set colours for notifications
        </Label>
        <ColourTagSection>
          <ColourTag
            colour={notificationBackgroundColour}
            onClick={() => openColorPicker("notificationBackgroundColour")}
          />
        </ColourTagSection>
        <ColourTagSection>
          <ColourTag
            colour={notificationTextColour}
            onClick={() => openColorPicker("notificationTextColour")}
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

export default CommentaryNotificationColourPicker;

const Container = styled.div`
  display: flex;
  margin: 0 5px 6px 5px;
  border-radius: 5px;
  width: 100%;
  align-items: center;
`;

const CoverClickDiv = styled.div`
  position: fixed;
  top: 0px;
  right: 0px;
  bottom: 0px;
  left: 0px;
  z-index: 1000;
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
  width: 100%;
`;

const Label = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  background-color: ${(props) => props.backgroundColour};
  color: ${(props) => props.textColour};
  padding: 5px;
  border-radius: 5px;
  flex: 1;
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
  margin-left: auto;
`;

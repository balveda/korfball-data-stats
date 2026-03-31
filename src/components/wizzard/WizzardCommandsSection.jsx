import React from "react";
import styled from "styled-components";

import { ArrowBack as BackIcon } from "@styled-icons/material/ArrowBack";
import { Cancel as CancelIcon } from "@styled-icons/material/Cancel";

import IconWrapper from "../common/IconWrapper";
import PanelRow from "../common/PanelRow";

export default function WizzardCommandsSection({
  handleBackWizzardAction,
  handleCancelWizzardAction,
  currentInputIndex,
}) {
  const showBackButton = currentInputIndex > 1;
  const showCancelButton = currentInputIndex > 1;
  return (
    <Container>
      <CommandRow>
        {showBackButton && (
          <MetaButton onClick={handleBackWizzardAction}>
            <IconWrapper size={40} clickable>
              <BackIcon />
            </IconWrapper>
            <ButtonText>Back</ButtonText>
          </MetaButton>
        )}
        {showCancelButton && (
          <MetaButton onClick={handleCancelWizzardAction}>
            <IconWrapper size={40} clickable>
              <CancelIcon />
            </IconWrapper>
            <ButtonText>Cancel</ButtonText>
          </MetaButton>
        )}
      </CommandRow>
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
  align-items: center;
`;

const CommandRow = styled(PanelRow)``;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    background: ${(props) =>
      props.colour || props.theme.colours.blackOpacity80};
    color: ${(props) => props.textColour || props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60};
  background: ${(props) => props.colour || props.theme.colours.blackOpacity60};
  cursor: pointer;
  margin-right: 5px;
  user-select: none;
  flex: 1;
  justify-content: center;
  padding: 10px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  user-select: none;
`;

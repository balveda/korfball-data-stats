import React from "react";
import styled from "styled-components";

import { CancelPresentation as CancelIcon } from "@styled-icons/material/CancelPresentation";
import { KeyboardArrowLeft as BackIcon } from "@styled-icons/material/KeyboardArrowLeft";

import VideoShortNavigation from "./VideoShortNavigation";

import IconWrapper from "./common/IconWrapper";

const VideoShortCommands = ({
  actions,
  currentAction,
  handleAddMoreClips,
  handleRemoveCurrentAction,
  goToAction,
}) => {
  return (
    <Container>
      <MetaButton active={true} onClick={() => handleAddMoreClips()}>
        <IconWrapper size={22}>
          <BackIcon />
        </IconWrapper>
        <ButtonText>Add more clips</ButtonText>
      </MetaButton>
      {actions.length > 1 && (
        <MetaButton
          active={true}
          onClick={() => handleRemoveCurrentAction(currentAction.actionId)}
        >
          <ButtonText>Remove</ButtonText>
          <IconWrapper size={22}>
            <CancelIcon />
          </IconWrapper>
        </MetaButton>
      )}
      {currentAction && (
        <VideoShortNavigation
          currentAction={currentAction}
          actions={actions}
          goToAction={goToAction}
        />
      )}
    </Container>
  );
};

export default VideoShortCommands;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  font-size: 14px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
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
  outline: none;
  text-decoration: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  outline: none;
  white-space: nowrap;
`;

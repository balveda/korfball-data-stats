import React from "react";
import styled from "styled-components";

import { KeyboardArrowLeft as BackIcon } from "@styled-icons/material/KeyboardArrowLeft";
import { KeyboardArrowRight as NextIcon } from "@styled-icons/material/KeyboardArrowRight";

import IconWrapper from "./common/IconWrapper";

const VideoShortNavigation = ({ currentAction, actions, goToAction }) => {
  if (!currentAction) return null;
  const currentActionIndex = currentAction.videoShortActionIndex;
  const progressText = currentAction
    ? `Clip ${currentActionIndex + 1}/${actions.length}
    `
    : "";

  const validPreviousAction = currentAction && currentActionIndex > 0;

  const validNextAction = currentAction && currentActionIndex < actions.length;

  const goToNextActionIndex = ({ direction }) => {
    switch (direction) {
      case "previous":
        if (currentActionIndex > 0) {
          goToAction({
            action: actions.find(
              (a) => a.videoShortActionIndex === currentActionIndex - 1
            ),
          });
        }
        break;
      case "next":
        if (currentActionIndex < actions.length) {
          goToAction({
            action: actions.find(
              (a) => a.videoShortActionIndex === currentActionIndex + 1
            ),
          });
        }
        break;
      default:
    }
  };

  return (
    <Container>
      <TwoSidedButton>
        <NavigateIconWrapper
          size={30}
          onClick={() => {
            if (validPreviousAction) {
              goToNextActionIndex({ direction: "previous" });
            }
          }}
          active={validPreviousAction}
        >
          <BackIcon />
        </NavigateIconWrapper>
        <ProgressWrapper>
          <ProgressText>{progressText}</ProgressText>
        </ProgressWrapper>
        <NavigateIconWrapper
          size={30}
          onClick={() => {
            if (validNextAction) {
              goToNextActionIndex({ direction: "next", skipCurrent: true });
            }
          }}
          active={validNextAction}
        >
          <NextIcon />
        </NavigateIconWrapper>
      </TwoSidedButton>
    </Container>
  );
};

export default VideoShortNavigation;

const Container = styled.div`
  display: flex;
  align-items: center;
  height: 41px;
`;

const TwoSidedButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  ${
    "" /* color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60}; */
  }
  background-color: ${(props) => props.theme.colours.blackOpacity60};
`;

const NavigateIconWrapper = styled(IconWrapper)`
  opacity: ${(props) => (props.active ? 0.9 : 0.4)};
`;

const ProgressText = styled.div`
  display: flex;
  align-items: center;
  white-space: nowrap;
  font-size: 12px;
  margin: 0 4px;
  text-transform: capitalize;
`;

const ProgressWrapper = styled.div`
  display: flex;
  cursor: pointer;
  opacity: ${(props) => (props.active ? 1 : 0.8)};
  &:hover {
    opacity: 1;
  }
`;

// const MetaButton = styled.button`
//   display: flex;
//   flex-direction: row;
//   align-items: center;
//   border-radius: 3px;
//   border: 1px solid transparent;
//   opacity: ${(props) => (props.active ? 0.8 : 0.5)};
//   &:hover {
//     border: 1px solid
//       ${(props) =>
//         props.active ? props.theme.colours.whiteOpacity20 : "transparent"};
//     opacity: ${(props) => (props.active ? 1 : 0.5)};
//   }
//   &:active {
//     transform: translateY(2px);
//   }
//   color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60};
//   background-color: ${(props) =>
//     props.colour || props.theme.colours.blackOpacity60};
//   cursor: ${(props) => (props.active ? "pointer" : "default")};
// `;

// const ButtonText = styled.div`
//   display: none;
//   flex-direction: row;
//   margin-right: 5px;
//   margin-left: 5px;
//   white-space: nowrap;
//   @media (${(props) => props.theme.device.tablet}) {
//     display: flex;
//   }
// `;

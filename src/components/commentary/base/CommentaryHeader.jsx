import React from "react";
import styled from "styled-components";

import { Fullscreen } from "@styled-icons/material/Fullscreen";
import { CloseFullscreen } from "@styled-icons/material/CloseFullscreen";

import { ChangeCircle } from "@styled-icons/material/ChangeCircle";

const CommentaryHeader = ({
  forceOnlyTwoDivisions,
  handleSetForceTwoDivisions,
  handleToggleAttackTeam,
}) => {
  return (
    <Container>
      <SwitchDivisionsWrapper onClick={handleToggleAttackTeam} />
      <RightHeader>
        {forceOnlyTwoDivisions && (
          <CloseFullScreenIcon
            onClick={() => handleSetForceTwoDivisions(false)}
          />
        )}
        {!forceOnlyTwoDivisions && (
          <FullScreenIcon onClick={() => handleSetForceTwoDivisions(true)} />
        )}
      </RightHeader>
    </Container>
  );
};

export default CommentaryHeader;

const Container = styled.div`
  display: flex;
  height: 60px;
  color: ${(props) => props.theme.commentary.colours.navTextColour};
  z-index: 200;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  width: 100%;
  z-index: 1;
  position: relative;
  align-items: center;
`;

const RightHeader = styled.div`
  display: flex;
  margin-left: auto;
  align-items: center;
  margin-right: 65px;
`;

const FullScreenIcon = styled(Fullscreen)`
  position: absolute;
  display: flex;
  right: 0;
  top: 0px;
  display: flex;
  margin-left: 5px;
  cursor: pointer;
  width: 50px;
  height: 50px;
  opacity: 0.7;
  &:hover {
    opacity: 1;
  }
  z-index: 100;
`;

const CloseFullScreenIcon = styled(CloseFullscreen)`
  position: absolute;
  display: flex;
  right: 0;
  top: 10px;
  display: flex;
  margin-left: 5px;
  cursor: pointer;
  width: 32px;
  height: 32px;
  opacity: 0.7;
  &:hover {
    opacity: 1;
  }
  z-index: 100;
`;

const SwitchDivisionsWrapper = styled(ChangeCircle)`
  position: absolute;
  display: flex;
  left: 50%;
  top: 0;
  transform: translate(-50%, 0);
  cursor: pointer;
  align-item: left;
  height: 50px;
  margin-left: auto;
  margin-right: auto;
  margin-top: 5px;
  z-index: 100;
  opacity: 0.8;
  &:hover {
    opacity: 1;
  }
`;

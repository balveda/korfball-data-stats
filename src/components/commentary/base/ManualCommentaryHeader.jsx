import React from "react";
import styled from "styled-components";

import { Fullscreen } from "@styled-icons/material/Fullscreen";
import { CloseFullscreen } from "@styled-icons/material/CloseFullscreen";

import { Cameraswitch } from "@styled-icons/material/Cameraswitch";
import { Edit } from "@styled-icons/material/Edit";
import { EditOff } from "@styled-icons/material/EditOff";
import { ChangeCircle } from "@styled-icons/material/ChangeCircle";
import { Launch } from "@styled-icons/material/Launch";
import { Menu } from "@styled-icons/material/Menu";

import IconWrapper from "../../common/IconWrapper";

const ManualCommentaryHeader = ({
  showFullScreen,
  handleToggleShowFullScreen,
  match,
  handleSwitchTeamSidesClick,
  showInputControls,
  toggleInputControls,
  handleToggleAttackTeam,
  toggleSideDrawer,
}) => {
  return (
    <Container>
      <IconWrapper size={50} onClick={toggleSideDrawer} cursorPointer={true}>
        <Menu />
      </IconWrapper>
      <SwitchDivisionsWrapper onClick={handleToggleAttackTeam} />

      <RightHeader>
        <MenuIconWrapper
          size={40}
          onClick={toggleInputControls}
          active={showInputControls}
          cursorPointer={true}
          addBorder={true}
        >
          {showInputControls ? <ExitInputIcon /> : <SetInputIcon />}
        </MenuIconWrapper>
        <MenuIconWrapper
          onClick={handleSwitchTeamSidesClick}
          size={40}
          cursorPointer={true}
        >
          <SwitchIcon />
        </MenuIconWrapper>
        <LaunchIconWrapper
          onClick={() => {
            window.open(
              `/manual-commentary-match/${match.matchId}/fullScreen`,
              "popup",
              "width=300,height=600"
            );
            return false;
          }}
          size={40}
          cursorPointer={true}
        >
          <Launch />
        </LaunchIconWrapper>
        {showFullScreen && (
          <CloseFullScreenIcon onClick={() => handleToggleShowFullScreen()} />
        )}
        {!showFullScreen && (
          <FullScreenIcon onClick={() => handleToggleShowFullScreen()} />
        )}
      </RightHeader>
    </Container>
  );
};

export default ManualCommentaryHeader;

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

const MenuIconWrapper = styled(IconWrapper)`
  display: flex;
  justify-content: flex-start;
  opacity: ${(props) => (props.active ? 1 : 0.6)};
  color: ${(props) => props.theme.commentary.colours.buttonTextColour};
  &:hover {
    opacity: 1;
  }
  cursor: ${(props) =>
    props.active && !props.cursorPointer ? "default" : "pointer"};
  margin-right: 10px;
  border: ${(props) =>
    props.addBorder
      ? `2px solid ${props.theme.commentary.colours.navTextColour}`
      : null};
  border-radius: 4px;
`;

const LaunchIconWrapper = styled.a`
  display: flex;
  text-decoration: none;
  margin-right: 10px;
  opacity: ${(props) => (props.active ? 1 : 0.6)};
  color: ${(props) => props.theme.commentary.colours.buttonTextColour};
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  cursor: pointer;
`;

const FullScreenIcon = styled(Fullscreen)`
  position: absolute;
  display: flex;
  right: 20px;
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
  right: 20px;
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

const SwitchIcon = styled(Cameraswitch)`
  display: flex;
  cursor: pointer;
  align-item: left;
  margin-left: 10px;
  margin-top: 5px;
  margin-right: 5px;
  width: 28px;
  height: 28px;
`;

const SetInputIcon = styled(Edit)`
  display: flex;
  cursor: pointer;
  align-item: left;
  margin-left: 10px;
  margin-top: 5px;
  width: 28px;
  height: 28px;
`;

const ExitInputIcon = styled(EditOff)`
  display: flex;
  cursor: pointer;
  align-item: left;
  margin-left: 10px;
  margin-top: 5px;
  width: 28px;
  height: 28px;
`;

const SwitchDivisionsWrapper = styled(ChangeCircle)`
  position: absolute;
  display: flex;
  left: 50%;
  top: 10%;
  transform: translate(-50%, 0);
  cursor: pointer;
  align-item: left;
  height: 70px;
  margin-left: auto;
  margin-right: auto;
  margin-top: 5px;
  opacity: 1;
  z-index: 100;
`;

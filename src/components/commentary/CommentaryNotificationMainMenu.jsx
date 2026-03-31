import React from "react";
import styled from "styled-components";
import { PushPin as PinIcon } from "@styled-icons/material/PushPin";

import Tabs from "../common/Tabs";

const CommentaryNotificationMainMenu = ({
  setActiveTabId,
  tabs,
  pinNotificationPanelOpen,
  setPinNotificationPanelOpen,
}) => {
  return (
    <Container>
      <Tabs tabs={tabs} setCurrentTabId={setActiveTabId} tabLevel={1} />
      <IconsWrapper>
        <IconWrapper
          size={32}
          onClick={() => setPinNotificationPanelOpen(!pinNotificationPanelOpen)}
          cursorPointer={true}
          active={pinNotificationPanelOpen}
        >
          <PinIcon />
        </IconWrapper>
      </IconsWrapper>
    </Container>
  );
};

export default CommentaryNotificationMainMenu;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 0 5px;
  height: 50px;
`;

const IconWrapper = styled.div`
  display: flex;
  color: ${(props) => props.textColour};
  fill: ${(props) => props.colour};
  cursor: ${(props) =>
    props.notClickable ? "default" : props.grabbable ? "grab" : "pointer"};
  height: ${(props) => (props.size ? `${props.size}px` : "14px")};
  width: ${(props) => (props.size ? `${props.size}px` : "14px")};
  margin: 5px;
  padding: 2px;
  opacity: ${(props) => (props.active ? 0.8 : 0.6)};
  &:hover {
    opacity: 1;
  }
  transform: ${(props) => (props.active ? "rotate(45deg)" : null)};
`;

const IconsWrapper = styled.div`
  display: flex;
  flex: 1;
  background-color: ${(props) => props.theme.commentary.colours.menuBackground};
`;

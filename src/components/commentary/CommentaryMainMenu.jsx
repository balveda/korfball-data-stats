import React from "react";
import styled from "styled-components";
import { Menu } from "@styled-icons/material/Menu";
import { Refresh } from "@styled-icons/material/Refresh";
import { Launch } from "@styled-icons/material/Launch";

import Tabs from "../common/Tabs";

const CommentaryMainMenu = ({
  handleSelectTopLevelTabId,
  tabs,
  toggleSideDrawer,
  handleRefreshFromWorldKorfball,
  commentaryStatus,
  match,
}) => {
  let statusColor;
  const { status } = commentaryStatus;
  switch (status) {
    case "good": {
      statusColor = "green";
      break;
    }
    case "bad": {
      statusColor = "red";
      break;
    }
    default:
  }

  return (
    <Container>
      <LeftSide>
        <MenuWrapper size={42} onClick={toggleSideDrawer} cursorPointer={true}>
          <Menu />
        </MenuWrapper>
        <RefreshWrapper
          size={42}
          onClick={handleRefreshFromWorldKorfball}
          color={statusColor}
        >
          <Refresh />
        </RefreshWrapper>
      </LeftSide>
      <Tabs
        tabs={tabs}
        setCurrentTabId={handleSelectTopLevelTabId}
        tabLevel={1}
      />
      <RightSide>
        <LaunchIconWrapper
          onClick={() => {
            window.open(
              `/commentary-match/${match.matchId}/fullScreen`,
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
      </RightSide>
    </Container>
  );
};

export default CommentaryMainMenu;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px 5px 0 5px;
  height: 55px;
`;

const IconWrapper = styled.div`
  display: flex;
  color: ${(props) => props.textColour};
  fill: ${(props) => props.colour};
  cursor: ${(props) =>
    props.notClickable ? "default" : props.grabbable ? "grab" : "pointer"};

  margin: 2px;
  padding: 2px;
  opacity: 0.8;
  &:hover {
    opacity: 1;
  }
`;

const LeftSide = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  background-color: ${(props) => props.theme.commentary.colours.menuBackground};
  padding-bottom: 5px;
`;

const RightSide = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  background-color: ${(props) => props.theme.commentary.colours.menuBackground};
  padding-bottom: 5px;
`;

const RefreshWrapper = styled(IconWrapper)`
  color: ${(props) => props.color};
  height: ${(props) => (props.size ? `${(props.size * 3) / 4}px` : "14px")};
  width: ${(props) => (props.size ? `${(props.size * 3) / 4}px` : "14px")};
  @media (${(props) => props.theme.device.tablet}) {
    height: ${(props) => (props.size ? `${props.size}px` : "14px")};
    width: ${(props) => (props.size ? `${props.size}px` : "14px")};
  }
`;

const MenuWrapper = styled(IconWrapper)`
  color: ${(props) => props.color};
  height: ${(props) => (props.size ? `${(props.size * 3) / 4}px` : "14px")};
  width: ${(props) => (props.size ? `${(props.size * 3) / 4}px` : "14px")};
  @media (${(props) => props.theme.device.tablet}) {
    height: ${(props) => (props.size ? `${props.size}px` : "14px")};
    width: ${(props) => (props.size ? `${props.size}px` : "14px")};
  }
`;

const LaunchIconWrapper = styled(IconWrapper)`
  opacity: 0.6;
  height: ${(props) => (props.size ? `${(props.size * 3) / 4}px` : "14px")};
  width: ${(props) => (props.size ? `${(props.size * 3) / 4}px` : "14px")};
  @media (${(props) => props.theme.device.tablet}) {
    height: ${(props) => (props.size ? `${props.size}px` : "14px")};
    width: ${(props) => (props.size ? `${props.size}px` : "14px")};
  }
`;

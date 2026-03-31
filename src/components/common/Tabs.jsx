import React from "react";
import styled from "styled-components";
import CustomIcon from "./CustomIcon";

import SpriteIcon from "./SpriteIcon";

const Tabs = ({
  tabs,
  setCurrentTabId,
  tabLevel,
  playlistState = null,
  height = null,
}) => {
  const selectedTopLevelTab = tabs.find((tab) => tab.selected);
  if (!selectedTopLevelTab) return null;
  let tabItems;
  let containerHeight = 0;
  let iconSize = 0;
  switch (tabLevel) {
    case 1: {
      tabItems = tabs.map((tab) => {
        return {
          id: tab.tabId,
          label: tab.label,
          selected: tab.selected,
          tabIcon: tab.tabIcon,
          shortLabel: tab.shortLabel,
        };
      });
      containerHeight = height ? height : 50;
      iconSize = height ? (height * 3) / 5 : 30;
      break;
    }
    case 2: {
      tabItems = selectedTopLevelTab.subTabs.map((tab) => {
        return {
          id: tab.subTabId,
          label: tab.label,
          selected: tab.selected,
          tabIcon: tab.tabIcon,
          shortLabel: tab.shortLabel,
        };
      });
      containerHeight = height ? height : 40;
      iconSize = height ? height / 2 : 20;
      break;
    }
    default:
      tabItems = [];
  }

  return (
    <Container containerHeight={containerHeight}>
      {tabItems.map((tabItem) => {
        return (
          <TabItem
            key={tabItem.id}
            onClick={() => setCurrentTabId(tabItem.id)}
            selected={tabItem.selected}
            tabLevel={tabLevel}
          >
            {tabItem.tabIcon && (
              <>
                {tabItem.tabIcon === "ikfIcon" && (
                  <SpriteIcon iconName="IKFLogo" height={24} />
                )}
                {tabItem.tabIcon === "klIcon" && (
                  <SpriteIcon iconName="KLLogo" height={24} />
                )}
                {!["ikfIcon", "klIcon"].includes(tabItem.tabIcon) && (
                  <CustomIcon iconType={tabItem.tabIcon} size={iconSize} />
                )}
              </>
            )}
            {tabItem.shortLabel && (
              <TextItem onClick={() => setCurrentTabId(tabItem.id)}>
                {tabItem.shortLabel}
              </TextItem>
            )}
            {playlistState &&
              tabLevel === 2 &&
              playlistState?.playlistPlaying &&
              playlistState?.playlistObject?.playlistTab === tabItem.id && (
                <CustomIcon
                  iconType="playlistIcon"
                  size={iconSize}
                  color="red"
                />
              )}
            <TabText tabLevel={tabLevel}>{tabItem.label}</TabText>
          </TabItem>
        );
      })}
    </Container>
  );
};

export default Tabs;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  background-color: ${(props) => props.theme.commentary.colours.menuBackground};
  flex-grow: 1;
  height: ${(props) => props.containerHeight}px;
  max-height: ${(props) => props.containerHeight}px;
`;

const TabItem = styled.div`
  display: flex;
  flex: 1;
  justify-content: center;
  border-bottom: ${(props) =>
    props.selected
      ? props.tabLevel === 1
        ? `4px solid  ${props.theme.commentary.colours.tabSelectedBorder}`
        : `2px solid ${props.theme.commentary.colours.subTabSelectedBorder}`
      : props.tabLevel === 1
      ? "4px solid transparent"
      : "2px solid transparent"};
  background-color: ${(props) =>
    props.selected
      ? props.tabLevel === 1
        ? props.theme.commentary.colours.tabSelectedBackground
        : props.theme.commentary.colours.subTabSelectedBackground
      : props.tabLevel === 1
      ? props.theme.commentary.colours.tabBackground
      : props.theme.commentary.colours.subTabSelectedBackground};
  cursor: ${(props) => (props.selected ? "default" : "pointer")};
  opacity: ${(props) => (props.selected ? 0.9 : 0.3)};
  text-transform: uppercase;
  font-size: ${(props) => (props.tabLevel === 1 ? "20px" : "16px")};
  &:hover {
    opacity: 1;
  }
  align-items: center;
  height: 100%;
`;

const TextItem = styled.div`
  display: flex;
  flex: 1;
  justify-content: center;
  border-bottom: ${(props) =>
    props.selected
      ? props.tabLevel === 1
        ? `4px solid  ${props.theme.commentary.colours.tabSelectedBorder}`
        : `2px solid ${props.theme.commentary.colours.subTabSelectedBorder}`
      : props.tabLevel === 1
      ? "4px solid transparent"
      : "2px solid transparent"};
  cursor: ${(props) => (props.selected ? "default" : "pointer")};
  opacity: ${(props) => (props.selected ? 1 : 0.95)};
  text-transform: uppercase;
  font-size: ${(props) => (props.tabLevel === 1 ? "20px" : "16px")};
  &:hover {
    opacity: 1;
  }
  align-items: center;
`;

const TabText = styled.div`
  display: none;
  padding: ${(props) => (props.tabLevel === 1 ? "5px" : "3px")};
  user-select: none;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

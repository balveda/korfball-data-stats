import React from "react";
import styled from "styled-components";

import { useUiState, useDispatchUiState } from "../context/UiContext";

import { Close as CloseIcon } from "@styled-icons/material/Close";

import CustomIcon from "./common/CustomIcon";

import {
  SET_SELECTED_SUB_TAB_ID,
  SET_SELECTED_TAB_ID,
  SHOW_ON_SCREEN_PANEL,
  TOGGLE_SHOW_WIZZARD_MENU,
} from "./../context/uiStateTypes";

const OnScreenVerticalMenu = ({ videoState, pageMode }) => {
  const uiState = useUiState();
  const { showOnScreenSidePanel, showWizzardMenu } = uiState;
  const dispatchUiState = useDispatchUiState();
  const topLevelTabItems = uiState.tabs
    .filter((t) => t.tabId !== "stats")
    .filter(
      (t) =>
        !pageMode ||
        pageMode === "capture" ||
        !t.hideWhenMatchViewModeNotCapture
    )
    .map((tab) => {
      return {
        id: tab.tabId,
        label: tab.label,
        selected: tab.selected,
        tabIcon: tab.tabIcon,
      };
    });

  const statsTabObject = uiState.tabs.find((t) => t.tabId === "stats");
  const statsTabItems = statsTabObject.subTabs.map((tab) => {
    return {
      id: tab.subTabId,
      label: tab.label,
      selected: tab.selected,
      tabIcon: tab.tabIcon,
    };
  });
  const selectedTopLevelTab = uiState.tabs.find((tab) => tab.selected);
  const selectedStatsTab = statsTabObject.subTabs.find((tab) => tab.selected);

  const handleSelectTopLevelTabId = (newTabId) => {
    if (showOnScreenSidePanel && newTabId === selectedTopLevelTab.tabId) {
      dispatchUiState({
        type: SHOW_ON_SCREEN_PANEL,
        payload: { showOnScreenSidePanel: false },
      });
    } else {
      dispatchUiState({
        type: SET_SELECTED_TAB_ID,
        payload: { tabId: newTabId },
      });
      dispatchUiState({
        type: SHOW_ON_SCREEN_PANEL,
        payload: { showOnScreenSidePanel: true },
      });
    }
  };
  const handleSelectStatsTabId = (newSubTabId) => {
    if (showOnScreenSidePanel && newSubTabId === selectedStatsTab.subTabId) {
      dispatchUiState({
        type: SHOW_ON_SCREEN_PANEL,
        payload: { showOnScreenSidePanel: false },
      });
    } else {
      dispatchUiState({
        type: SET_SELECTED_SUB_TAB_ID,
        payload: { tabId: "stats", subTabId: newSubTabId },
      });
      dispatchUiState({
        type: SHOW_ON_SCREEN_PANEL,
        payload: { showOnScreenSidePanel: true },
      });
    }
  };

  const handleToggleShowSettings = () => {
    dispatchUiState({ type: TOGGLE_SHOW_WIZZARD_MENU });
  };

  return (
    <Container
      showOnScreenSidePanel={showOnScreenSidePanel}
      showDarkBackground={!videoState?.playing}
    >
      {showOnScreenSidePanel ? (
        <IconWrapper
          onClick={() =>
            dispatchUiState({
              type: SHOW_ON_SCREEN_PANEL,
              payload: { showOnScreenSidePanel: false },
            })
          }
        >
          <CloseIcon />
        </IconWrapper>
      ) : (
        <IconWrapper />
      )}
      {statsTabItems.map((tabItem) => {
        return (
          <IconWrapper
            key={tabItem.id}
            onClick={() => handleSelectStatsTabId(tabItem.id)}
            selected={tabItem.selected && showOnScreenSidePanel}
          >
            {tabItem.tabIcon && (
              <CustomIcon iconType={tabItem.tabIcon} size={30} />
            )}
          </IconWrapper>
        );
      })}
      {topLevelTabItems.map((tabItem) => {
        return (
          <IconWrapper
            key={tabItem.id}
            onClick={() => handleSelectTopLevelTabId(tabItem.id)}
            selected={tabItem.selected && showOnScreenSidePanel}
          >
            {tabItem.tabIcon && (
              <CustomIcon iconType={tabItem.tabIcon} size={30} />
            )}
          </IconWrapper>
        );
      })}
      {pageMode === "capture" && (
        <>
          <Divider />
          <IconWrapper
            onClick={handleToggleShowSettings}
            selected={showWizzardMenu && showOnScreenSidePanel}
          >
            <CustomIcon iconType="settingsIcon" size={30} />
          </IconWrapper>
        </>
      )}
    </Container>
  );
};

export default OnScreenVerticalMenu;

const Container = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  z-index: ${(props) => (props.showOnScreenSidePanel ? 20160 : 20030)};
  display: flex;
  flex-direction: column;
  padding: 5px;
  align-items: center;
  border-bottom-left-radius: 4px;
  border-bottom-right-radius: 4px;
  background-color: ${(props) =>
    props.showDarkBackground ? props.theme.colours.blackOpacity80 : ""};
  &:hover {
    background-color: ${(props) =>
      props.showDarkBackground
        ? props.theme.colours.blackOpacity80
        : props.theme.colours.matchPanelBackground};
  }
`;

const Divider = styled.div`
  display: flex;
  width: 50%;
  margin: 5px auto;
  height: 4px;
  background-color: ${(props) => props.theme.colours.menuDividerBackground};
  border-radius: 20%;
`;

const IconWrapper = styled.div`
  display: flex;
  flex-direction: row;
  color: ${(props) => props.theme.colours.matchHeaderIconColour};
  cursor: pointer;
  &:hover {
    opacity: 1;
  }
  height: 40px;
  width: 40px;
  align-items: center;
  margin: 2px;
  padding: 2px;
  margin-bottom: 10px;
  opacity: ${(props) => (props.selected ? 0.9 : 0.6)};
  justify-content: center;
  align-items: center;
`;

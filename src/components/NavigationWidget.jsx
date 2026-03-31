import React from "react";
import styled from "styled-components";

import { Settings as SettingsIcon } from "@styled-icons/material/Settings";

import { useUiState, useDispatchUiState } from "../context/UiContext";

import NavigationElement from "./NavigationElement";
import NavigationSelector from "./NavigationSelector";

import IconWrapper from "./common/IconWrapper";

import { getNavigationTypes } from "../utils/getNavigationTypes";
import { TOGGLE_SHOW_NAVIGATION_SELECTOR } from "./../context/uiStateTypes";

const NavigationWidget = ({
  videoState,
  dispatchVideoState,
  teams,
  allActions,
  currentActionIndex,
  handleSeekTo,
  match,
  atBottom,
}) => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const navigationTypes = getNavigationTypes(uiState.pageMode);
  const { currentNavigationType } = videoState;
  const navigationType = navigationTypes.find(
    (t) => t.type === currentNavigationType
  );

  const toggleNavigationSelector = () => {
    dispatchUiState({ type: TOGGLE_SHOW_NAVIGATION_SELECTOR });
  };
  const { showNavigationSelector } = uiState;
  return (
    <Container>
      <NavigationElement
        navigationType={navigationType}
        teams={teams}
        allActions={allActions}
        currentActionIndex={currentActionIndex}
        widgetElement={true}
        handleSeekTo={handleSeekTo}
        dispatchVideoState={dispatchVideoState}
        videoState={videoState}
      />
      <IconWrapper
        size={22}
        active={showNavigationSelector}
        onClick={toggleNavigationSelector}
      >
        <SettingsIcon />
      </IconWrapper>
      {showNavigationSelector && (
        <NavigationSelector
          videoState={videoState}
          dispatchVideoState={dispatchVideoState}
          currentActionIndex={currentActionIndex}
          match={match}
          teams={teams}
          allActions={allActions}
          handleSeekTo={handleSeekTo}
          toggleNavigationSelector={toggleNavigationSelector}
          atBottom={atBottom}
        />
      )}
    </Container>
  );
};

export default NavigationWidget;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 160px;
  border-radius: 4px;
  position: relative;
  ${
    "" /* border: 1px solid ${(props) => props.theme.colours.whiteOpacity40}; */
  }
`;

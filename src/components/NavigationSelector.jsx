import React from "react";
import styled from "styled-components";

import { useUiState } from "../context/UiContext";

import { Close as CloseIcon } from "@styled-icons/material/Close";

import IconWrapper from "./common/IconWrapper";
import PanelRow from "./common/PanelRow";
import NavigationElement from "./NavigationElement";
import SecondsSliderInput from "./common/SecondsSliderInput";

import { getNavigationTypes } from "../utils/getNavigationTypes";
import { SET_NAVIGATION_OFFSET } from "../hooks/videoStateTypes";

const NavigationSelector = ({
  videoState,
  dispatchVideoState,
  match,
  teams,
  allActions,
  currentActionIndex,
  handleSeekTo,
  toggleNavigationSelector,
  atBottom,
}) => {
  const uiState = useUiState();
  const navigationTypes = getNavigationTypes(uiState.pageMode);

  const setNavigationOffset = (value) => {
    dispatchVideoState({
      type: SET_NAVIGATION_OFFSET,
      payload: { navigationOffset: value },
    });
  };

  return (
    <Container atBottom={atBottom}>
      <NavigationHeader accent={true}>
        <HeaderText>Set navigation type</HeaderText>{" "}
        <CloseIconWrapper size={22} onClick={toggleNavigationSelector}>
          <CloseIcon />
        </CloseIconWrapper>
      </NavigationHeader>

      {navigationTypes.map((navigationType, index) => {
        return (
          <NavigationRow
            key={navigationType.label}
            accent={(index + 1) % 2 === 0}
          >
            <NavigationElement
              navigationType={navigationType}
              match={match}
              teams={teams}
              videoState={videoState}
              dispatchVideoState={dispatchVideoState}
              allActions={allActions}
              currentActionIndex={currentActionIndex}
              handleSeekTo={handleSeekTo}
            />
          </NavigationRow>
        );
      })}
      <SliderSection>
        <OffsetLabel>{`Offset ${videoState.navigationOffset ? "-" : ""}${
          videoState.navigationOffset
        }s`}</OffsetLabel>
        <SecondsSliderInput
          navigationOffset={videoState.navigationOffset}
          setNavigationOffset={setNavigationOffset}
        />
      </SliderSection>
    </Container>
  );
};

export default NavigationSelector;

const Container = styled.div`
  position: absolute;
  top: 40px;
  ${({ atBottom }) =>
    atBottom &&
    `transform: translate(0, -100%); top: 0;
  `}
  left: -50px;
  display: flex;
  flex-direction: column;
  width: 200px;
  background-color: ${(props) => props.theme.colours.blackOpacity80};
`;

const HeaderText = styled.div`
  display: flex;
  text-transform: uppercase;
`;

const NavigationHeader = styled(PanelRow)`
  text-transform: uppercase;
  position: relative;
`;

const NavigationRow = styled(PanelRow)`
  padding: 0;
`;

const SliderSection = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 10px 10px 20px 10px;
  width: 100%;
  background-color: ${(props) => props.theme.colours.rowBackgroundAccent};
`;

const OffsetLabel = styled.div`
  display: flex;
  width: 100%;
  font-size: 14px;
  margin-right: 5px;
  justify-content: center;
`;

const CloseIconWrapper = styled(IconWrapper)`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

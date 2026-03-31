import React from "react";
import styled from "styled-components";

import { useUiState } from "../context/UiContext";

import EventsNavigation from "./EventsNavigation";
import StaticScoreboard from "./common/StaticScoreboard";
import NavigationWidget from "./NavigationWidget";
import SkipControl from "./SkipControl";

const NavigationController = ({
  dispatchVideoState,
  match,
  allActions,
  videoState,
  currentActionIndex,
  teams,
  playlistState,
  handleSeekTo,
  atBottom = false,
}) => {
  const uiState = useUiState();
  const { pageMode } = uiState;
  const actions = allActions.filter((a) => a.actionIndex <= currentActionIndex);
  return (
    <Container width={uiState.videoWidth}>
      <LeftSide>
        <ScoreboardWrapper>
          <StaticScoreboard
            teams={teams}
            match={match}
            actions={actions}
            videoState={videoState}
          />
        </ScoreboardWrapper>
      </LeftSide>
      <RightSide>
        <NavigationWidget
          videoState={videoState}
          dispatchVideoState={dispatchVideoState}
          teams={teams}
          allActions={allActions}
          currentActionIndex={currentActionIndex}
          handleSeekTo={handleSeekTo}
          atBottom={atBottom}
        />
        <EventsNavigation
          dispatchVideoState={dispatchVideoState}
          match={match}
          allActions={allActions}
          videoState={videoState}
          currentActionIndex={currentActionIndex}
          playlistState={playlistState}
          handleSeekTo={handleSeekTo}
        />
        {pageMode === "view" && !playlistState.playlistPlaying && (
          <SkipControlWrapper>
            <SkipControl
              dispatchVideoState={dispatchVideoState}
              allActions={allActions}
              videoState={videoState}
              currentActionIndex={currentActionIndex}
              handleSeekTo={handleSeekTo}
            />
          </SkipControlWrapper>
        )}
      </RightSide>
    </Container>
  );
};

export default NavigationController;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: ${(props) => props.width}px;
  font-size: 14px;
  flex-wrap: wrap;
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity5};
  align-items: center;
  justify-content: flex-start;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const LeftSide = styled.div`
  display: flex;
  justify-content: center;
  @media (${(props) => props.theme.device.tablet}) {
    justify-content: flex-start;
  }
`;

const RightSide = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  @media (${(props) => props.theme.device.tablet}) {
    justify-content: flex-start;
  }
`;

const ScoreboardWrapper = styled.div`
  display: none;
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
  }
`;

const SkipControlWrapper = styled.div`
  display: flex;
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
  }
`;

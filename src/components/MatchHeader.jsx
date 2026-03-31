import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { useUiState, useDispatchUiState } from "../context/UiContext";
import CustomIcon from "./common/CustomIcon";

import MatchLiveStatus from "./MatchLiveStatus";
import NavigationController from "./NavigationController";
import PlaylistWidget from "./PlaylistWidget";
import StaticScoreboard from "./common/StaticScoreboard";

import { SET_MATCH_VIEW_MODE } from "../context/uiStateTypes";

const MatchHeader = ({
  allActions,
  videoState,
  match,
  dispatchVideoState,
  currentActionIndex,
  teams,
  handleSeekTo,
  playlistState,
  dispatchPlaylistState,
  players,
}) => {
  const actions = allActions.filter((a) => a.actionIndex <= currentActionIndex);
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const { matchViewMode, videoWidth, showOnScreenSidePanel } = uiState;
  const { playlistPlaying } = playlistState;
  return (
    <Container
      positionStatic={matchViewMode === "withSidePanel"}
      showOnScreenSidePanel={showOnScreenSidePanel}
    >
      <InnerContainer
        showDarkBackground={!videoState.playing}
        widthString={
          matchViewMode === "withSidePanel" ? "100%" : `${videoWidth}px`
        }
      >
        <LeftSide>
          <HomeLink to={"/"} style={{ textDecoration: "none" }}>
            korfball.io
          </HomeLink>
          {playlistPlaying && (
            <ScoreboardWrapper>
              <StaticScoreboard
                teams={teams}
                match={match}
                actions={actions}
                videoState={videoState}
              />
            </ScoreboardWrapper>
          )}
        </LeftSide>
        {playlistPlaying && (
          <PlaylistWidget
            playlistState={playlistState}
            dispatchPlaylistState={dispatchPlaylistState}
            teams={teams}
            match={match}
            players={players}
            allActions={allActions}
            videoState={videoState}
            handleSeekTo={handleSeekTo}
          />
        )}
        {!playlistPlaying &&
          !showOnScreenSidePanel &&
          matchViewMode === "onScreen" && (
            <NavigationController
              videoState={videoState}
              dispatchVideoState={dispatchVideoState}
              currentActionIndex={currentActionIndex}
              match={match}
              teams={teams}
              allActions={allActions}
              playlistState={playlistState}
              handleSeekTo={handleSeekTo}
            />
          )}
        {!uiState.disableOnScreenMode && (
          <RightSide>
            {match?.live && (
              <MatchLiveStatus
                videoState={videoState}
                allActions={allActions}
              />
            )}
            {!showOnScreenSidePanel && (
              <IconWrapper
                onClick={() =>
                  dispatchUiState({
                    type: SET_MATCH_VIEW_MODE,
                    payload: {
                      matchViewMode:
                        matchViewMode === "onScreen"
                          ? "withSidePanel"
                          : "onScreen",
                    },
                  })
                }
              >
                <CustomIcon
                  iconType={
                    matchViewMode === "onScreen"
                      ? "closeFullscreen"
                      : "fullscreen"
                  }
                  size={30}
                />
              </IconWrapper>
            )}
          </RightSide>
        )}
      </InnerContainer>
    </Container>
  );
};

export default MatchHeader;

const Container = styled.div`
  position: ${(props) => (props.positionStatic ? "static" : "absolute")};
  top: 0;
  left: 0;
  z-index: ${(props) => (props.showOnScreenSidePanel ? 20030 : 20100)};
  width: 100%;
  font-size: 20px;
  align-items: center;
  height: 41px;
  display: none;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const InnerContainer = styled.div`
  display: flex;
  padding: 5px 5px 0 5px;
  width: ${(props) => props.widthString};
  font-size: 20px;
  align-items: center;
  margin: 0 auto;
  background-color: ${(props) =>
    props.showDarkBackground ? props.theme.colours.blackOpacity80 : ""};
`;

const ScoreboardWrapper = styled.div`
  display: none;
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
  }
`;

const LeftSide = styled.div`
  display: flex;
  align-items: center;
`;

const RightSide = styled.div`
  display: flex;
  align-items: center;
  padding-right: 2px;
  margin-left: auto;
`;

const IconWrapper = styled.div`
  display: flex;
  flex-direction: row;
  color: ${(props) => props.theme.colours.matchHeaderIconColour};
  cursor: pointer;
  &:hover {
    color: ${(props) => props.theme.colours.matchHeaderIconHoverColour};
  }
  align-items: center;
  margin: 2px;
  padding: 2px;
`;

const HomeLink = styled(Link)`
  display: none;
  justify-content: bottom;
  padding: 5px;
  text-transform: ${(prop) => (prop.uppercase ? "uppercase" : "")};
  color: ${(props) => props.theme.colours.navbarColour};
  text-decoration: none;
  &:hover,
  &:active {
    text-decoration: none;
    outline: none;
  }
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
  }
`;

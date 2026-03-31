import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { useUiState } from "../context/UiContext";

import PlaylistNavigation from "./PlaylistNavigation";
import PlaylistMenu from "./PlaylistMenu";

const PlaylistHeader = ({
  match,
  playlistObject,
  currentAction,
  allActions,
  matches,
  goToAction,
  goToMatch,
  loopPlaylist,
  showActionsList,
  showMatchesList,
  handleShowList,
  setShowPlayers,
  setShowMatchPanel,
  setShowPlaylistSettings,
  showPlayers,
  showMatchPanel,
  showPlaylistSettings,
}) => {
  const uiState = useUiState();

  const { playlistVideoWidth } = uiState;
  const videoPlayerObject =
    match && match.videoRef && match.videoRef.getInternalPlayer
      ? match.videoRef?.getInternalPlayer()
      : null;
  const videoPlaying =
    videoPlayerObject && videoPlayerObject.getPlayerState
      ? videoPlayerObject.getPlayerState() === 1
      : false;

  return (
    <Container>
      <InnerContainer
        showDarkBackground={!videoPlaying}
        width={playlistVideoWidth}
      >
        <HomeLink to={"/"} style={{ textDecoration: "none" }}>
          korfball.io
        </HomeLink>

        <PlaylistTitle>{`${playlistObject.title}`}</PlaylistTitle>

        <PlaylistNavigation
          match={match}
          playlistObject={playlistObject}
          currentAction={currentAction}
          allActions={allActions}
          goToAction={goToAction}
          goToMatch={goToMatch}
          matches={matches}
          loopPlaylist={loopPlaylist}
          showActionsList={showActionsList}
          showMatchesList={showMatchesList}
          handleShowList={handleShowList}
        />
        {!uiState.disableOnScreenMode && (
          <RightSide>
            <PlaylistMenu
              setShowPlayers={setShowPlayers}
              setShowPlaylistSettings={setShowPlaylistSettings}
              setShowMatchPanel={setShowMatchPanel}
              showPlayers={showPlayers}
              showPlaylistSettings={showPlaylistSettings}
              showMatchPanel={showMatchPanel}
              playlistObject={playlistObject}
            />
          </RightSide>
        )}
      </InnerContainer>
    </Container>
  );
};

export default PlaylistHeader;

const Container = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  z-index: 20100;
  display: flex;
  width: 100%;
  font-size: 24px;
  align-items: center;
  height: 41px;
`;

const InnerContainer = styled.div`
  display: flex;
  padding: 5px 5px 0 5px;
  width: ${(props) => props.width}px;
  align-items: center;
  margin: 0 auto;
  background-color: ${(props) =>
    props.showDarkBackground ? props.theme.colours.blackOpacity80 : ""};
  font-size: 18px;
`;

const PlaylistTitle = styled.div`
  display: flex;
  margin-right: 10px;
  overflow: hidden;
  font-size: 16px;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

const RightSide = styled.div`
  display: flex;
  align-items: center;
  padding-right: 2px;
  margin-left: auto;
`;

const HomeLink = styled(Link)`
  display: flex;
  justify-content: bottom;
  padding: 5px;
  text-transform: ${(prop) => (prop.uppercase ? "uppercase" : "")};
  color: ${(props) => props.theme.colours.navbarColour};
  text-decoration: none;
  margin-right: 10px;
  &:hover,
  &:active {
    text-decoration: none;
    outline: none;
  }
`;

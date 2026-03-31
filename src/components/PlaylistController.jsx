import React, { useState, useMemo } from "react";
import styled from "styled-components";

import { useDispatchUiState } from "../context/UiContext";

import { PlayCircleFilled as StartPlaylistIcon } from "@styled-icons/material/PlayCircleFilled";
import { CancelPresentation as StopPlaylistIcon } from "@styled-icons/material/CancelPresentation";
import { KeyboardArrowLeft as BackIcon } from "@styled-icons/material/KeyboardArrowLeft";
import { KeyboardArrowRight as NextIcon } from "@styled-icons/material/KeyboardArrowRight";

import usePlaylistObject from "../hooks/usePlaylistObjects";

import CustomScrollContainer from "./common/CustomScrollContainer";
import PanelRow from "./common/PanelRow";
import SecondsRangeInput from "./common/SecondsRangeInput";

import PlaylistList from "./PlaylistList";
import PlaylistFilters from "./PlaylistFilters";
import SelectPlayers from "./SelectPlayers";
import MetaPlaylistFilters from "./MetaPlaylistFilters";
import PlaylistTitle from "./PlaylistTitle";

import IconWrapper from "./common/IconWrapper";
import { getNextAndPreviousPlaylistTimesAndPlaylistActions } from "../utils/playlistFunctions";

import { getPlaylistFilters, getMaxShots } from "../utils/playlistFunctions";

import { START_CUSTOM_PLAYLIST, CANCEL_PLAYLIST } from "../hooks/playlistTypes";
import { SHOW_ON_SCREEN_PANEL } from "../context/uiStateTypes";
import { PLAY_VIDEO } from "../hooks/videoStateTypes";

const PlaylistController = ({
  videoState,
  dispatchVideoState,
  allActions,
  teams,
  playlistState,
  dispatchPlaylistState,
  players,
  playlistTab,
  match,
  handleSeekTo,
}) => {
  const dispatchUiState = useDispatchUiState();
  const { playlistObjects, dispatchPlaylistObjects } = usePlaylistObject();
  const [currentMetaPlaylistType, setCurrentMetaPlaylistType] =
    useState("highlights");

  const playlistObject = playlistObjects.find((playlistObject) =>
    playlistObject.metaPlaylistType
      ? playlistObject.metaPlaylistType === currentMetaPlaylistType
      : playlistObject.playlistTab === playlistTab
  );

  const [playersSelected, setPlayersSelected] = useState(false);

  const { playlistPlaying, offsetBefore, offsetAfter } = playlistState;

  const { playlistFilters } = getPlaylistFilters({ playlistTab });

  const selectedPlayerIds = playlistObject?.selectedPlayerIds || [];
  if (selectedPlayerIds.length === 0 && playersSelected) {
    setPlayersSelected(false);
  }
  const handleDispatchPlaylistObject = ({ type, payload }) => {
    dispatchPlaylistObjects({
      type,
      payload: {
        ...payload,
        playlistTab,
        currentMetaPlaylistType: currentMetaPlaylistType,
      },
    });
  };

  const handleStartPlaylistClick = () => {
    const offset =
      playlistObject.playlistType === "attacks"
        ? 0
        : playlistState.offsetBefore;
    const playlistStartTime =
      playlistActions.reduce((acc, val) => {
        return !acc && val.createdAt ? val.createdAt : acc;
      }, null) - offset;
    if (playlistStartTime) {
      handleSeekTo({
        seekToTime: playlistStartTime,
        seekNotification: {
          seekFromTime: videoState.playedSeconds,
          seekToTime: playlistStartTime,
          seekRealTime: Date.now(),
          seekType: "playlist",
          seekLabel: "start playlist",
        },
      });
    }
    dispatchPlaylistState({
      type: START_CUSTOM_PLAYLIST,
      payload: {
        allActions,
        playlistObject,
      },
    });
    dispatchVideoState({ type: PLAY_VIDEO });
    dispatchUiState({
      type: SHOW_ON_SCREEN_PANEL,
      payload: { showOnScreenSidePanel: false },
    });
  };

  const playlistPlayingFromThisTab =
    playlistPlaying &&
    playlistState?.playlistObject?.playlistTab === playlistTab;

  const {
    nextPlaylistSeekToTime,
    previousPlaylistSeekToTime,
    playlistActions,
  } = getNextAndPreviousPlaylistTimesAndPlaylistActions({
    playlistObject,
    allActions,
    playlistState,
    videoState,
    playlistPlayingFromThisTab,
  });

  const maxShots = useMemo(() => {
    return getMaxShots(allActions, playlistObject.playlistType);
  }, [allActions, playlistObject.playlistType]);

  const enablePlaylistNavigation =
    Date.now() - playlistState.lastSeekToTimeSet >
    playlistState.delayBeforeSeekAgain;

  const showPlaylistTitle = playlistObject && playlistPlayingFromThisTab;
  const showSelectedPlayers =
    !playlistPlayingFromThisTab && playlistTab === "players";
  const showSettingsSection = playlistTab !== "players" || playersSelected;

  const showPlaylistfilters = playlistTab !== "highlights";

  const showMetaPlaylistFilters =
    playlistTab === "highlights" && !playlistPlayingFromThisTab;

  const showOffsetControls =
    (playlistTab !== "players" || playersSelected) &&
    playlistObject.playlistType !== "attacks";

  const showPlaylistList = playlistTab !== "players" || playersSelected;

  return (
    <Container>
      <CustomScrollContainer noScroll={false}>
        {showPlaylistTitle && (
          <PlaylistTitle
            playlistObject={playlistObject}
            teams={teams}
            players={players}
            match={match}
          />
        )}
        {showSelectedPlayers && (
          <SelectPlayers
            basePlayers={players}
            teams={teams}
            selectedPlayerIds={selectedPlayerIds}
            handleDispatchPlaylistObject={handleDispatchPlaylistObject}
            playersSelected={playersSelected}
            setPlayersSelected={setPlayersSelected}
            allActions={allActions}
          />
        )}
        {showSettingsSection && (
          <SettingsContainer>
            {showPlaylistfilters && (
              <PlaylistFilters
                playlistObject={playlistObject}
                handleDispatchPlaylistObject={handleDispatchPlaylistObject}
                teams={teams}
                playlistFilters={playlistFilters}
                maxShots={maxShots}
                match={match}
              />
            )}
            {showMetaPlaylistFilters && (
              <MetaPlaylistFilters
                playlistObject={playlistObject}
                handleDispatchPlaylistObject={handleDispatchPlaylistObject}
                teams={teams}
                playlistFilters={playlistFilters}
                currentMetaPlaylistType={currentMetaPlaylistType}
                setCurrentMetaPlaylistType={setCurrentMetaPlaylistType}
                match={match}
              />
            )}

            {showOffsetControls && (
              <PanelRow>
                <RangeInputLabel>{`clip length: ${
                  offsetBefore + offsetAfter
                }s`}</RangeInputLabel>
                <SecondsRangeInput
                  offsetBefore={offsetBefore}
                  offsetAfter={offsetAfter}
                  dispatchPlaylistState={dispatchPlaylistState}
                />
              </PanelRow>
            )}
          </SettingsContainer>
        )}
        {(playlistTab !== "players" || playersSelected) && (
          <CenteredPanelRow>
            {!playlistPlayingFromThisTab && (
              <MetaButton active={true} onClick={handleStartPlaylistClick}>
                <ButtonText>start playlist</ButtonText>
                <IconWrapper size={26}>
                  <StartPlaylistIcon />
                </IconWrapper>
              </MetaButton>
            )}
            {playlistPlayingFromThisTab && (
              <MetaButton
                onClick={() => {
                  dispatchPlaylistState({
                    type: CANCEL_PLAYLIST,
                  });
                }}
              >
                <ButtonText>cancel playlist</ButtonText>
                <IconWrapper size={26}>
                  <StopPlaylistIcon />
                </IconWrapper>
              </MetaButton>
            )}
            {playlistPlayingFromThisTab && (
              <MetaButton
                active={previousPlaylistSeekToTime && enablePlaylistNavigation}
                onClick={() => {
                  if (previousPlaylistSeekToTime) {
                    handleSeekTo({
                      seekToTime: previousPlaylistSeekToTime,
                      seekNotification: {
                        seekFromTime: videoState.playedSeconds,
                        seekToTime: previousPlaylistSeekToTime,
                        seekRealTime: Date.now(),
                        seekType: "playlist",
                        seekLabel: "",
                      },
                    });
                  }
                }}
              >
                <IconWrapper size={26}>
                  <BackIcon />
                </IconWrapper>
                <ButtonText>Back</ButtonText>
              </MetaButton>
            )}

            {playlistPlayingFromThisTab && (
              <MetaButton
                active={nextPlaylistSeekToTime && enablePlaylistNavigation}
                onClick={() => {
                  if (nextPlaylistSeekToTime) {
                    handleSeekTo({
                      seekToTime: nextPlaylistSeekToTime,
                      seekNotification: {
                        seekFromTime: videoState.playedSeconds,
                        seekToTime: nextPlaylistSeekToTime,
                        seekRealTime: Date.now(),
                        seekType: "playlist",
                        seekLabel: "",
                      },
                    });
                  }
                }}
              >
                <ButtonText>Next</ButtonText>
                <IconWrapper size={26}>
                  <NextIcon />
                </IconWrapper>
              </MetaButton>
            )}
          </CenteredPanelRow>
        )}
        {showPlaylistList && (
          <PlaylistList
            playlistState={playlistState}
            allActions={allActions}
            players={players}
            teams={teams}
            videoState={videoState}
            dispatchVideoState={dispatchVideoState}
            playlistObject={playlistObject}
            playlistActions={playlistActions}
            handleSeekTo={handleSeekTo}
            playlistPlayingFromThisTab={playlistPlayingFromThisTab}
          />
        )}
      </CustomScrollContainer>
    </Container>
  );
};

export default PlaylistController;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 400px;
  flex-grow: 1;
  font-size: 14px;
  width: 100%;
  padding-left: 4px;
`;

const SettingsContainer = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
`;

const CenteredPanelRow = styled(PanelRow)`
  justify-content: center;
`;

const RangeInputLabel = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  white-space: nowrap;
  margin-top: 15px;
  width: 170px;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  outline: none;
  text-decoration: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  outline: none;
  white-space: nowrap;
`;

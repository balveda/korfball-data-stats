import React from "react";
import styled from "styled-components";

import { CancelPresentation as StopPlaylistIcon } from "@styled-icons/material/CancelPresentation";
import { KeyboardArrowLeft as BackIcon } from "@styled-icons/material/KeyboardArrowLeft";
import { KeyboardArrowRight as NextIcon } from "@styled-icons/material/KeyboardArrowRight";

import { CANCEL_PLAYLIST } from "../hooks/playlistTypes";
import IconWrapper from "./common/IconWrapper";
import ActionDetailsRow from "./common/ActionDetailsRow";

import { getNextAndPreviousPlaylistTimesAndPlaylistActions } from "../utils/playlistFunctions";

const PlaylistWidget = ({
  playlistState,
  dispatchPlaylistState,
  teams,
  match,
  players,
  allActions,
  videoState,
  handleSeekTo,
}) => {
  const { playlistPlaying, playlistObject } = playlistState;
  const enablePlaylistNavigation =
    Date.now() - playlistState.lastSeekToTimeSet >
    playlistState.delayBeforeSeekAgain;
  const {
    nextPlaylistSeekToTime,
    previousPlaylistSeekToTime,
    playlistActions,
  } = getNextAndPreviousPlaylistTimesAndPlaylistActions({
    playlistObject,
    allActions,
    playlistState,
    videoState,
    playlistPlayingFromThisTab: true,
  });
  const action = playlistActions[0];
  return (
    <Container showBackground={false} showBorderBottom={false}>
      {playlistPlaying && (
        <>
          <MetaButton
            onClick={() => {
              dispatchPlaylistState({
                type: CANCEL_PLAYLIST,
              });
            }}
          >
            <ButtonText>cancel playlist</ButtonText>
            <IconWrapper size={22}>
              <StopPlaylistIcon />
            </IconWrapper>
          </MetaButton>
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
        </>
      )}
      {action && playlistPlaying && (
        <ActionsDetailsWrapper>
          <ActionDetailsRow
            teams={teams}
            players={players}
            action={action}
            videoState={videoState}
            match={match}
          />
        </ActionsDetailsWrapper>
      )}
    </Container>
  );
};

export default PlaylistWidget;

const Container = styled.div`
  display: flex;
  flex-direction: ${(props) => (props.showContentInColumn ? "column" : "row")};
  width: 100%;
  font-size: 18px;
  flex-wrap: wrap;
  border-top: ${(props) =>
    props.showContentInColumn
      ? `1px solid ${props.theme.colours.whiteOpacity5}`
      : null};
  align-items: center;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: ${(props) =>
    props.iconPosition === "right" ? "row-reverse" : "row"};
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.blackOpacity40};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  white-space: nowrap;
`;

const ActionsDetailsWrapper = styled.div`
  display: flex;
  width: 400px;
  background-color: ${(props) => props.theme.colours.blackOpacity40};
  border-radius: 4px;
`;

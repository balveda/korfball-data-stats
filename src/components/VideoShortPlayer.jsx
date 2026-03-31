import React, { useEffect, useState, useRef } from "react";
import styled from "styled-components";
import "react-image-crop/dist/ReactCrop.css";

import PlaylistVideo from "./PlaylistVideo";

import VideoShortController from "./VideoShortController";

import VideoShortCropAndPosition from "./VideoShortCropAndPosition";
import VideoShortCommands from "./VideoShortCommands";

import { saveVideoShortAction } from "api/apiFunctions";
import {
  REMOVE_ACTION_FROM_VIDEO_SHORT,
  SET_VIDEO_SHORT_CURRENT_ACTION,
  UPDATE_CURRENT_ACTION_INDEX,
} from "../hooks/allActionsTypes";

const VideoShortPlayer = ({
  matches,
  actions,
  videoShortSettings,
  showHeaderAtBottom,
  dispatchVideoShortActions,
  currentAction,
  dispatchCurrentActionIndex,
  currentActionIndex,
}) => {
  const showVideo = true;
  const currentMatch =
    currentAction && matches
      ? matches.find((m) => m.matchId === currentAction.matchId)
      : null;

  const { playlistVideoWidth, playlistVideoHeight } = {
    playlistVideoWidth: 800,
    playlistVideoHeight: (800 * 9) / 16,
  };

  const [playlistPlaying, setPlaylistPlaying] = useState(true);
  // eslint-disable-next-line no-unused-vars
  const [loopCurrentAction, setLoopCurrentAction] = useState(true);

  // eslint-disable-next-line no-unused-vars
  const [keyEvent, setKeyEvent] = useState(null);
  // use ref to not trigger useEffect with offset before change
  const offsetBeforeRef = useRef();
  offsetBeforeRef.current = videoShortSettings.offsetBefore;
  const offsetAfter = videoShortSettings.offsetAfter;

  const handleRemoveCurrentAction = (removeActionId) => {
    if (actions.length < 2) return;
    // this use of indexOf is sus
    const index = actions.indexOf((a) => a.actionId === removeActionId);
    let nextCurrentActionId;
    if (index === 0) {
      nextCurrentActionId = actions[1];
    } else {
      nextCurrentActionId = actions[index - 1];
    }
    dispatchVideoShortActions({
      type: REMOVE_ACTION_FROM_VIDEO_SHORT,
      payload: { removeActionId },
    });
    dispatchVideoShortActions({
      type: SET_VIDEO_SHORT_CURRENT_ACTION,
      payload: { newCurrentActionId: nextCurrentActionId },
    });
  };

  const handleGoToAction = ({ action }) => {
    dispatchCurrentActionIndex({
      type: UPDATE_CURRENT_ACTION_INDEX,
      payload: { value: action.videoShortActionIndex },
    });
  };

  const goToNextActionIndex = ({ direction }) => {
    switch (direction) {
      case "previous":
        if (currentActionIndex > 0) {
          handleGoToAction({
            action: actions.find(
              (a) => a.videoShortActionIndex === currentActionIndex - 1
            ),
          });
        }
        break;
      case "next":
        if (currentActionIndex < actions.length) {
          handleGoToAction({
            action: actions.find(
              (a) => a.videoShortActionIndex === currentActionIndex + 1
            ),
          });
        }
        break;
      default:
    }
  };

  const onVideoEnd = () => {};

  const setVideoRef = ({ matchId, videoRef }) => {
    if (currentMatch && currentMatch.matchId === matchId) {
      currentMatch.videoRef = videoRef;
    }
  };

  const onVideoProgress = ({ matchId, progressProps }) => {
    const match = matches.find((m) => m.matchId === matchId);
    if (
      !match.showVideo ||
      !progressProps.playedSeconds ||
      currentAction.matchId !== matchId
    )
      return;

    let isPastCurrentAction = false;
    const currentAttackIndex = currentAction.startAttackIndex
      ? currentAction.startAttackIndex
      : currentAction.attackIndex;
    switch (videoShortSettings.type) {
      case "attacks": {
        const endOfAttackAction = actions.find(
          (a) =>
            a.attackIndex === currentAttackIndex &&
            a.lastActionOfAttack &&
            a.matchId === matchId
        );
        isPastCurrentAction =
          progressProps.playedSeconds >
          endOfAttackAction.createdAt + offsetAfter;
        break;
      }
      default:
        isPastCurrentAction =
          progressProps.playedSeconds > currentAction.createdAt + offsetAfter;
    }
    if (isPastCurrentAction) {
      if (loopCurrentAction) {
        goToNextActionIndex({ direction: "previous" });
      } else {
        goToNextActionIndex({ direction: "next" });
      }
    }
  };

  const handleVideoError = () => {};

  const onKeyDown = (event) => {
    setKeyEvent({
      code: event.code,
      ctrlKey: event.ctrlKey,
      altKey: event.altKey,
      repeat: event.repeat,
    });
  };

  const handleCompletedCrop = (crop) => {
    saveVideoShortAction({ action: { ...currentAction, crop } });
  };

  // useEffect(() => {
  //   if (keyEvent) {
  //     setKeyEvent(null);
  //     processPlaylistKeyPress({ keyEvent, goToAction });
  //   }
  // }, [goToAction, keyEvent]);

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  if (document.activeElement.nodeName === "IFRAME") {
    document.activeElement.blur();
  }

  const handleTogglePlayPause = (currentState) => {
    setPlaylistPlaying(!currentState);
  };

  const handleAddMoreClips = () => {};

  return (
    <Container>
      <Row>
        {currentAction && (
          <VideoShortCommands
            currentAction={currentAction}
            actions={actions}
            handleRemoveCurrentAction={handleRemoveCurrentAction}
            handleAddMoreClips={handleAddMoreClips}
            goToAction={handleGoToAction}
          />
        )}
      </Row>
      <VideoContainer
        width={playlistVideoWidth}
        height={playlistVideoHeight}
        showHeaderAtBottom={showHeaderAtBottom}
      >
        {showVideo && currentMatch && (
          <PlaylistVideo
            match={{
              ...currentMatch,
              showVideo: true,
              url: `${currentMatch.videoURL}#t=${Math.ceil(
                currentAction.createdAt - offsetBeforeRef.current
              )}`,
            }}
            onVideoEnd={onVideoEnd}
            onVideoProgress={onVideoProgress}
            videoDimensions={{
              height: playlistVideoHeight,
              width: playlistVideoWidth,
            }}
            setVideoRef={setVideoRef}
            handleVideoError={handleVideoError}
            controls={0}
            playlistPlaying={playlistPlaying}
          />
        )}
        <MaskContainer
          width={playlistVideoWidth}
          height={playlistVideoHeight}
          onClick={() => handleTogglePlayPause(playlistPlaying)}
        >
          <VideoShortCropAndPosition
            height={playlistVideoHeight}
            width={playlistVideoWidth}
            handleCompletedCrop={handleCompletedCrop}
          />
        </MaskContainer>
      </VideoContainer>

      <ContentContainer
        width={playlistVideoWidth}
        showHeaderAtBottom={showHeaderAtBottom}
      >
        {currentAction && (
          <VideoShortController
            action={currentAction}
            dispatchVideoShortActions={dispatchVideoShortActions}
            actions={actions}
          />
        )}
      </ContentContainer>
    </Container>
  );
};

export default VideoShortPlayer;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: ${(props) => props.theme.colours.darkAccentBackground};
  user-select: none;
  margin: 0 auto;
  position: relative;
  min-height: 1000px;
  width: 100%;
`;

const MaskContainer = styled.div`
  z-index: 100000;
  display: flex;
  flex-direction: row;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  position: relative;
`;

const Row = styled.div`
  display: flex;
  width: 100%;
`;

const VideoContainer = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  margin: 0 auto;
  position: relative;
`;

const ContentContainer = styled.div`
  display: flex;
  width: 100%;
  position: relative;
  width: ${(props) => props.width}px;
  min-height: 200px;
  margin: 0 auto;
`;

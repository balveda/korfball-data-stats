import React, { createRef, useEffect, useState, useRef } from 'react';
import styled from 'styled-components';
import ReactPlayer from 'react-player';
import { Audio } from 'react-loader-spinner';

import { useUiState } from '../context/UiContext';

import OnScreenStatus from './OnScreenStatus';
import OnScreenSpeed from './OnScreenSpeed';
import OnScreenSeekNotification from './OnScreenSeekNotification';
import OnScreenSkipStepNotification from './OnScreenSkipStepNotification';

import {
  ON_VIDEO_READY,
  SET_VIDEO_PROGRESS,
  SET_VIDEO_DURATION,
  PLAY_VIDEO,
  PAUSE_VIDEO,
  SET_VIDEO_REF,
  SKIP_FORWARD_BY_NAV_TYPE,
  TOGGLE_PLAY_PAUSE,
  SKIP_BACK_BY_NAV_TYPE,
  INCREASE_SKIP_STEP,
  DECREASE_SKIP_STEP,
} from '../hooks/videoStateTypes';

const MatchVideo = ({
  videoState,
  match,
  dispatchVideoState,
  allActions,
  children,
}) => {
  const uiState = useUiState();
  const videoContainerRef = createRef();
  const videoRefSetRef = useRef();
  const [showOnScreenStatus, setShowOnScreenStatus] = useState(false);

  const onReady = () => {
    if (!videoState.videoReady) {
      dispatchVideoState({
        type: ON_VIDEO_READY,
      });
    }
  };

  const onProgress = (progressProps) => {
    const { seeking, videoReady } = videoState;
    if (!seeking && videoReady) {
      dispatchVideoState({
        type: SET_VIDEO_PROGRESS,
        payload: { progressProps },
      });
    }
  };

  const resetFocusOnBlur = () => {
    if (document.activeElement.nodeName === 'IFRAME') {
      document.activeElement.blur();
    }
  };

  const onPlay = () => {
    dispatchVideoState({ type: PLAY_VIDEO });
    resetFocusOnBlur();
  };

  const onPause = () => {
    dispatchVideoState({ type: PAUSE_VIDEO });
    resetFocusOnBlur();
  };

  const onDuration = (duration) => {
    dispatchVideoState({
      type: SET_VIDEO_DURATION,
      payload: { duration },
    });
  };

  const setVideoPlayerRef = (videoRef) => {
    if (videoRef && !videoRefSetRef.current) {
      videoRefSetRef.current = true;
      dispatchVideoState({
        type: SET_VIDEO_REF,
        payload: { videoRef },
      });
    }
  };

  // handle clear lastKeyCommand
  // - useEffect listens for lastKeyCommand change, sets ref, calls setShowOnScreenStatus

  const timer = useRef();
  const lastKeyCommand = useRef();

  useEffect(() => {
    if (videoState.lastKeyCommand !== lastKeyCommand.current) {
      lastKeyCommand.current = videoState.lastKeyCommand;
      setShowOnScreenStatus(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setShowOnScreenStatus(false);
        timer.current = null;
        lastKeyCommand.current = null;
      }, 1000);
    }
    return () => clearInterval(timer.current);
  }, [videoState.lastKeyCommand]);

  const handleMouseMove = () => {
    setShowOnScreenStatus(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setShowOnScreenStatus(false);
      timer.current = null;
    }, 1000);
  };

  useEffect(() => {
    if (
      [
        SKIP_BACK_BY_NAV_TYPE,
        SKIP_FORWARD_BY_NAV_TYPE,
        TOGGLE_PLAY_PAUSE,
        PLAY_VIDEO,
        PAUSE_VIDEO,
        INCREASE_SKIP_STEP,
        DECREASE_SKIP_STEP,
      ].includes(lastKeyCommand)
    ) {
      setShowOnScreenStatus(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        setShowOnScreenStatus(false);
        timer.current = null;
      }, 1000);
    }
  }, [lastKeyCommand]);

  const {
    videoURL,
    videoStartTime,
    localVideo,
    showVideo,
    playing,
    videoSpeed,
    playVideoSounds,
  } = videoState;
  const url = videoStartTime
    ? localVideo
      ? `${window.location.origin}/videos/${match.wkMatchId}.mp4#t=${videoStartTime}`
      : `${videoURL}#t=${Math.ceil(videoStartTime)}`
    : null;

  const { videoHeight, videoWidth, matchViewMode, windowWidth } = uiState;
  const { showYoutubeControls } = uiState;

  return (
    <Container
      ref={videoContainerRef}
      id="matchVideo"
      videoHeight={videoHeight}
      videoWidth={videoWidth}
      windowWidth={windowWidth}
      showFull={matchViewMode === 'onScreen'}
      onMouseMove={handleMouseMove}
    >
      {false && showOnScreenStatus && (
        <OnScreenStatus
          videoState={videoState}
          allActions={allActions}
          dispatchVideoState={dispatchVideoState}
          uiState={uiState}
        />
      )}
      {url && !uiState.screenshotMode && (
        <OnScreenSeekNotification
          videoState={videoState}
          allActions={allActions}
          dispatchVideoState={dispatchVideoState}
          uiState={uiState}
        />
      )}
      {url && !uiState.screenshotMode && (
        <OnScreenSkipStepNotification
          videoState={videoState}
          allActions={allActions}
          dispatchVideoState={dispatchVideoState}
          uiState={uiState}
        />
      )}
      {url && <OnScreenSpeed videoState={videoState} uiState={uiState} />}
      {showVideo && url && (
        <ReactPlayer
          id="react-player-div"
          className="react-player"
          url={url}
          playing={playing}
          muted={!playVideoSounds && true}
          volume={1}
          onProgress={onProgress}
          onReady={onReady}
          onPlay={onPlay}
          onPause={onPause}
          onDuration={onDuration}
          onError={(err) => console.error(err)}
          playbackRate={videoSpeed}
          progressInterval={250}
          width={videoWidth}
          height={videoHeight}
          ref={setVideoPlayerRef}
          fallback={
            <CentreWrapper>
              <Audio
                height="100"
                width="100"
                color="#4fa94d"
                ariaLabel="audio-loading"
                wrapperStyle={{}}
                wrapperClass="wrapper-class"
                visible={true}
              />
            </CentreWrapper>
          }
          config={{
            youtube: {
              playerVars: {
                showinfo: 0,
                disablekb: 1,
                origin: 'http://127.0.0.1:3000/',
                controls: showYoutubeControls ? 1 : 0,
              },
            },
            file: { attributes: { controls: true } },
          }}
        />
      )}
      {match && <ImageContainer src={match?.youtubeThumbnail} />}

      {children}
    </Container>
  );
};

export default MatchVideo;

const Container = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  margin: 0 auto;
  position: relative;
  user-select: none;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const ImageContainer = styled.img`
  display: flex;
  width: 100%;
  aspect-ratio: 800 / 450;
`;

import React, {
  createRef,
  useLayoutEffect,
  useEffect,
  useState,
  useRef,
} from "react";
import styled from "styled-components";
import { Audio } from "react-loader-spinner";

import YouTube from "react-youtube";

import { useUiState, useDispatchUiState } from "../context/UiContext";

import OnScreenStatus from "./OnScreenStatus";
import OnScreenSpeed from "./OnScreenSpeed";
import OnScreenSeekNotification from "./OnScreenSeekNotification";
import OnScreenSkipStepNotification from "./OnScreenSkipStepNotification";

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
} from "../hooks/videoStateTypes";

const YouTubeVideo = ({
  videoState,
  match,
  dispatchVideoState,
  allActions,
  children,
}) => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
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
    if (document.activeElement.nodeName === "IFRAME") {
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

  const { videoURL, videoStartTime, localVideo, showVideo } = videoState;
  const url = videoStartTime
    ? localVideo
      ? `${window.location.origin}/videos/${match.wkMatchId}.mp4#t=${videoStartTime}`
      : `${videoURL}#t=${videoStartTime}`
    : null;
  // const url = `${window.location.origin}/videos/2515.mp4#t=${videoStartTime}`;
  const { playing, videoSpeed, playVideoSounds } = videoState;
  const { videoHeight, videoWidth, matchViewMode, windowWidth } = uiState;
  const { showYoutubeControls } = uiState;
  // console.info(ReactPlayer.canPlay(url));

  const opts = {
    width: videoWidth,
    height: videoHeight,
    playerVars: {
      showinfo: 0,
      disablekb: 1,
      // origin: window.location.origin,
      controls: showYoutubeControls ? 1 : 0,
    },
  };

  const onError = (props) => {
    console.error(props);
  };

  function YouTubeGetID(url) {
    var ID = "";
    url = url
      .replace(/(>|<)/gi, "")
      .split(/(vi\/|v=|\/v\/|youtu\.be\/|\/embed\/)/);
    if (url[2] !== undefined) {
      ID = url[2].split(/[^0-9a-z_\-]/i);
      ID = ID[0];
    } else {
      ID = url;
    }
    return ID;
  }

  const videoId = videoURL ? YouTubeGetID(videoURL) : null;

  return (
    <Container
      ref={videoContainerRef}
      id="matchVideo"
      videoHeight={videoHeight}
      videoWidth={videoWidth}
      windowWidth={windowWidth}
      showFull={matchViewMode === "onScreen"}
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
      {videoId && showVideo && url && (
        <YouTube
          id="react-player-div"
          className="react-player"
          videoId={videoId}
          loading="eager"
          opts={opts}
          onReady={onReady}
          onPlay={onPlay}
          onPause={onPause}
          //   onEnd={onEnd}
          onError={onError}
          //   onStateChange={onStateChange}
          //   onPlaybackRateChange={onPlaybackRateChange}
          //   onPlaybackQualityChange={onPlaybackQualityChange}
          //   url={url}
          //   playing={playing}
          //   muted={!playVideoSounds && true}
          //   volume={1}
          //   onProgress={onProgress}
          //   onReady={onReady}
          //   onPlay={onPlay}
          //   onPause={onPause}
          //   onDuration={onDuration}
          //   playbackRate={videoSpeed}
          //   progressInterval={250}
          //   ref={setVideoPlayerRef}
          // fallback={
          //   <CentreWrapper>
          //     <Audio
          //       height="100"
          //       width="100"
          //       color="#4fa94d"
          //       ariaLabel="audio-loading"
          //       wrapperStyle={{}}
          //       wrapperClass="wrapper-class"
          //       visible={true}
          //     />
          //   </CentreWrapper>
          // }
          //   opts={opts}
          //   config={{
          //     youtube: {
          //       playerVars: {
          //         showinfo: 0,
          //         disablekb: 1,
          //         origin: "http://127.0.0.1:5173",
          //         controls: showYoutubeControls ? 1 : 0,
          //       },
          //     },
          //     file: { attributes: { controls: true } },
          //   }}
        />
      )}
      {children}
    </Container>
  );
};

export default YouTubeVideo;

const Container = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  margin: 0 auto;
  position: relative;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

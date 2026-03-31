import React from "react";
import styled from "styled-components";
import ReactPlayer from "react-player";

const PlaylistVideo = ({
  match,
  onVideoProgress,
  setVideoRef,
  onVideoEnd,
  videoDimensions,
  controls,
  playlistPlaying,
}) => {
  const { url, showVideo } = match;

  const onProgress = (progressProps) => {
    onVideoProgress({
      matchId: match.matchId,
      progressProps,
    });
  };

  const setMatchVideoRef = (videoRef) => {
    if (!match.videoRef) {
      setVideoRef({
        matchId: match.matchId,
        videoRef: videoRef,
      });
    }
  };

  const onEnded = () => {
    onVideoEnd({ matchId: match.matchId });
  };

  const onReady = () => {};

  const onError = () => {
    // handleVideoError()
  };
  if (!url) return null;
  return (
    <Container
      height={videoDimensions.height}
      width={videoDimensions.width}
      active={showVideo}
    >
      <ReactPlayer
        id="react-player-div"
        className={"react-player"}
        url={url}
        playing={showVideo && playlistPlaying}
        muted={true}
        volume={1}
        onReady={onReady}
        onError={onError}
        onProgress={onProgress}
        onEnded={onEnded}
        playbackRate={1}
        progressInterval={250}
        width="100%"
        height="100%"
        ref={setMatchVideoRef}
        fallback={<div>loading...</div>}
        config={{
          youtube: {
            playerVars: {
              showinfo: 0,
              disablekb: 1,
              origin: `${window.location.origin}`,
              controls: `${controls === 0 ? 0 : 1}`,
            },
          },
          file: { attributes: { controls: controls ? true : false } },
        }}
      />
    </Container>
  );
};

export default PlaylistVideo;

const Container = styled.div`
  position: absolute;
  height: ${(props) => props.height}px;
  width: ${(props) => props.width}px;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  overflow-x: hidden;
  overflow-y: hidden;
  overflow: hidden;
  z-index: ${(props) => (props.active ? 10000 : 0)};
`;

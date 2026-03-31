import React, { useEffect, useState, useRef, useCallback } from "react";
import styled from "styled-components";

import { useUiState } from "../context/UiContext";

import PlaylistVideo from "./PlaylistVideo";
import PlaylistPlayers from "./PlaylistPlayers";
import PlaylistHeader from "./PlaylistHeader";
import PlaylistSettings from "./PlaylistSettings";
import PlaylistActionsList from "./PlaylistActionsList";
import PlaylistMatchesList from "./PlaylistMatchesList";
import PlaylistMatchPanel from "./PlaylistMatchPanel";
import { processPlaylistKeyPress } from "utils/keyDownFunctions";

import {
  processGoToPlaylistMatch,
  processRenderAndCueOnPlaylistMatches,
} from "../utils/playlistFunctions";

const PlaylistPlayer = ({
  playlistObject,
  teams,
  competitions,
  team,
  players,
  allActions,
  allMatches,
  showHeaderAtBottom,
}) => {
  const uiState = useUiState();
  const { playlistVideoWidth, playlistVideoHeight } = uiState;
  const [matches, setMatches] = useState([]);
  const [currentAction, setCurrentAction] = useState();
  const [loopPlaylist, setLoopPlaylist] = useState(true);
  const [keyEvent, setKeyEvent] = useState(null);
  const [showActionsList, setShowActionsList] = useState(false);
  const [showMatchesList, setShowMatchesList] = useState(false);
  const [listPositionX, setListPositionX] = useState(null);
  const [showMatchPanel, setShowMatchPanel] = useState(false);
  const [showPlayers, setShowPlayers] = useState(false);
  const [showPlaylistSettings, setShowPlaylistSettings] = useState(false);
  const [playedSecondsObject, setPlayedSecondsObject] = useState(null);

  const [playlistState, setPlaylistState] = useState({
    offsetBefore: 3,
    offsetAfter: 3,
  });

  // use ref to not trigger useEffect with offset before change
  const offsetBeforeRef = useRef();
  offsetBeforeRef.current =
    playlistObject.type === "attacks" ? 0 : playlistState.offsetBefore;
  const offsetBefore = offsetBeforeRef.current;
  const offsetAfter = playlistState.offsetAfter;

  const currentMatch = currentAction
    ? matches.find((m) => m.matchId === currentAction.matchId)
    : null;

  const videoPlayerObject =
    currentMatch &&
    currentMatch.videoRef &&
    currentMatch.videoRef.getInternalPlayer
      ? currentMatch.videoRef.getInternalPlayer()
      : null;
  const videoPlaying =
    videoPlayerObject && videoPlayerObject.getPlayerState
      ? videoPlayerObject.getPlayerState() === 1
      : false;

  useEffect(() => {
    setMatches(
      processRenderAndCueOnPlaylistMatches({
        matches: allMatches,
        allActions,
        playlistObject,
        offsetBefore: offsetBeforeRef.current,
        setCurrentAction,
        renderIndex: 0,
        cueIndex: 1,
      })
    );
  }, [allActions, allMatches, playlistObject]);

  const goToMatch = useCallback(
    ({ direction, match }) => {
      setPlayedSecondsObject(null);
      processGoToPlaylistMatch({
        currentAction,
        allMatches,
        direction,
        loopPlaylist,
        allActions,
        offsetBefore,
        match,
        setCurrentAction,
        playlistObject,
        setMatches,
      });
    },
    [
      allActions,
      allMatches,
      currentAction,
      loopPlaylist,
      offsetBefore,
      playlistObject,
    ]
  );

  const goToAction = useCallback(
    ({ direction, skipCurrent, action }) => {
      if (action) {
        setCurrentAction(action);
        const match = matches.find((m) => m.matchId === action.matchId);
        match.videoRef.seekTo(action.createdAt - offsetBefore);
        return;
      }
      const playedSeconds = playedSecondsObject
        ? playedSecondsObject.playedSeconds
        : null;
      const matchActions = allActions.filter(
        (a) => a.matchId === currentAction.matchId
      );
      switch (playlistObject.type) {
        case "attacks": {
          const currentAttackIndex = currentAction.startAttackIndex;
          switch (direction) {
            case "next": {
              const nextAttackAction = matchActions.find(
                (a) => a.startAttackIndex > currentAttackIndex
              );
              if (nextAttackAction) {
                setCurrentAction(nextAttackAction);
                const match = matches.find(
                  (m) => m.matchId === currentAction.matchId
                );
                if (nextAttackAction.createdAt > playedSeconds) {
                  match.videoRef.seekTo(nextAttackAction.createdAt);
                }
              } else {
                goToMatch({ direction: "next" });
              }
              break;
            }
            case "previous": {
              const previousAttackAction = [...allActions]
                .reverse()
                .find((a) => a.startAttackIndex > currentAttackIndex);
              if (previousAttackAction) {
                setCurrentAction(previousAttackAction);
                const match = matches.find(
                  (m) => m.matchId === currentAction.matchId
                );
                match.videoRef.seekTo(previousAttackAction.createdAt);
              } else {
                goToMatch({ direction: "previous" });
              }
              break;
            }
            default:
          }
          break;
        }
        default:
          switch (direction) {
            case "next": {
              const nextActionIndex = matchActions.reduce((acc, val) => {
                return !acc &&
                  playedSeconds &&
                  val.createdAt > playedSeconds + offsetBefore &&
                  (!skipCurrent ||
                    val.actionIndex !== currentAction.actionIndex)
                  ? val.actionIndex
                  : acc;
              }, null);
              if (nextActionIndex) {
                const nextAction = matchActions.find(
                  (a) => a.actionIndex === nextActionIndex
                );
                setCurrentAction(nextAction);
                const match = matches.find(
                  (m) => m.matchId === currentAction.matchId
                );
                if (
                  nextAction.createdAt - offsetBefore >
                  playedSeconds + offsetAfter
                ) {
                  match.videoRef.seekTo(nextAction.createdAt - offsetBefore);
                }
              } else {
                if (matches.length === 1) {
                  const match = matches.find(
                    (m) => m.matchId === currentAction.matchId
                  );
                  const firstAction = allActions.find(
                    (a) => a.matchId === match.matchId
                  );
                  match.videoRef.seekTo(firstAction.createdAt - offsetBefore);
                } else {
                  goToMatch({ direction: "next" });
                }
              }
              break;
            }
            case "previous": {
              const previousActionIndex = allActions.reduce((acc, val) => {
                return val.matchId === currentAction.matchId &&
                  val.actionIndex < currentAction.actionIndex
                  ? val.actionIndex
                  : acc;
              }, null);
              if (previousActionIndex) {
                const previousAction = allActions.find(
                  (a) =>
                    a.matchId === currentAction.matchId &&
                    a.actionIndex === previousActionIndex
                );
                setCurrentAction(previousAction);
                const match = matches.find(
                  (m) => m.matchId === currentAction.matchId
                );
                match.videoRef.seekTo(previousAction.createdAt - offsetBefore);
              } else {
                goToMatch({ direction: "previous" });
              }
              break;
            }
            default:
          }
      }
    },
    [
      allActions,
      currentAction,
      goToMatch,
      matches,
      offsetAfter,
      offsetBefore,
      playedSecondsObject,
      playlistObject.type,
    ]
  );

  const onVideoEnd = ({ matchId }) => {
    if (matchId === currentAction.matchId) {
      setPlayedSecondsObject(null);
      goToMatch({ direction: "next" });
    }
  };

  const setVideoRef = ({ matchId, videoRef }) => {
    setMatches(
      matches.map((match) => {
        if (match.matchId === matchId) {
          match.videoRef = videoRef;
        }
        return match;
      })
    );
  };

  const onVideoProgress = ({ matchId, progressProps }) => {
    const match = matches.find((m) => m.matchId === matchId);
    if (
      !match.showVideo ||
      !progressProps.playedSeconds ||
      currentAction.matchId !== matchId
    )
      return;

    setPlayedSecondsObject({
      matchId,
      playedSeconds: progressProps.playedSeconds,
    });
    let isPastCurrentAction = false;
    const currentAttackIndex = currentAction.startAttackIndex
      ? currentAction.startAttackIndex
      : currentAction.attackIndex;
    switch (playlistObject.type) {
      case "attacks": {
        const endOfAttackAction = allActions.find(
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
      goToAction({ direction: "next", skipCurrent: true });
    }
  };

  const handleVideoError = () => {
    console.error("video error");
    goToMatch({ direction: "next" });
  };

  const onKeyDown = (event) => {
    setKeyEvent({
      code: event.code,
      ctrlKey: event.ctrlKey,
      altKey: event.altKey,
      repeat: event.repeat,
    });
  };

  useEffect(() => {
    if (keyEvent) {
      setKeyEvent(null);
      processPlaylistKeyPress({ keyEvent, goToAction });
    }
  }, [goToAction, keyEvent]);

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  if (document.activeElement.nodeName === "IFRAME") {
    document.activeElement.blur();
  }

  const handleShowList = ({ type, event }) => {
    setListPositionX(event.clientX);
    switch (type) {
      case "actions":
        setShowActionsList((state) => !state);
        setShowMatchesList(false);
        break;
      case "matches":
        setShowMatchesList((state) => !state);
        setShowActionsList(false);
        break;
    }
  };

  const handleSeekTo = ({ seekToTime }) => {
    if (currentMatch && currentMatch.videoRef) {
      currentMatch.videoRef.seekTo(seekToTime);
    }
  };

  return (
    <Container width={playlistVideoWidth}>
      <VideoContainer
        width={playlistVideoWidth}
        height={playlistVideoHeight}
        showHeaderAtBottom={showHeaderAtBottom}
      >
        {matches
          .filter((m) => m.renderVideo)
          .map((match) => {
            return (
              <PlaylistVideo
                key={match.matchId}
                match={match}
                onVideoEnd={onVideoEnd}
                onVideoProgress={onVideoProgress}
                videoDimensions={{
                  height: playlistVideoHeight,
                  width: playlistVideoWidth,
                }}
                setVideoRef={setVideoRef}
                handleVideoError={handleVideoError}
                controls={1}
                playlistPlaying={true}
              />
            );
          })}
      </VideoContainer>
      <ContentContainer
        width={playlistVideoWidth}
        showHeaderAtBottom={showHeaderAtBottom}
      >
        {matches?.find((m) => m.renderVideo) && (
          <PlaylistHeader
            match={matches.find((m) => m.renderVideo && m.showVideo)}
            playlistObject={playlistObject}
            allActions={allActions}
            teams={teams}
            currentAction={currentAction}
            goToMatch={goToMatch}
            goToAction={goToAction}
            matches={matches}
            loopPlaylist={loopPlaylist}
            playlistState={playlistState}
            setPlaylistState={setPlaylistState}
            setLoopPlaylist={setLoopPlaylist}
            showActionsList={showActionsList}
            showMatchesList={showMatchesList}
            handleShowList={handleShowList}
            showPlayers={showPlayers}
            showPlaylistSettings={showPlaylistSettings}
            showMatchPanel={showMatchPanel}
            setShowPlayers={setShowPlayers}
            setShowPlaylistSettings={setShowPlaylistSettings}
            setShowMatchPanel={setShowMatchPanel}
          />
        )}

        {showPlayers && (
          <OnScreenPlaylistPlayersWrapper
            showDarkBackground={!videoPlaying}
            showHeaderAtBottom={showHeaderAtBottom}
          >
            <PlaylistPlayers
              playlistObject={playlistObject}
              teams={teams}
              team={team}
              currentMatch={currentMatch}
              currentAction={currentAction}
              players={players}
              allActions={allActions}
              showInColumn={!showHeaderAtBottom}
            />
          </OnScreenPlaylistPlayersWrapper>
        )}
        {showPlaylistSettings && playlistObject.type !== "attacks" && (
          <OnScreenSettingsWrapper
            showHeaderAtBottom={showHeaderAtBottom}
            showDarkBackground={!videoPlaying}
          >
            <PlaylistSettings
              playlistState={playlistState}
              setPlaylistState={setPlaylistState}
              loopPlaylist={loopPlaylist}
              setLoopPlaylist={setLoopPlaylist}
              setShowPlaylistSettings={setShowPlaylistSettings}
            />
          </OnScreenSettingsWrapper>
        )}

        {showMatchesList && currentAction && (
          <OnScreenPlaylistMatchesWrapper
            positionX={listPositionX}
            showHeaderAtBottom={showHeaderAtBottom}
          >
            <PlaylistMatchesList
              teams={teams}
              goToMatch={goToMatch}
              matches={matches}
              currentAction={currentAction}
              setShowMatchesList={setShowMatchesList}
              competitions={competitions}
            />
          </OnScreenPlaylistMatchesWrapper>
        )}

        {showActionsList && currentAction && (
          <OnScreenPlaylistActionsWrapper
            positionX={listPositionX}
            showHeaderAtBottom={showHeaderAtBottom}
          >
            <PlaylistActionsList
              currentAction={currentAction}
              allActions={allActions}
              teams={teams}
              players={players}
              goToAction={goToAction}
              matches={matches}
              setShowActionsList={setShowActionsList}
            />
          </OnScreenPlaylistActionsWrapper>
        )}
        {showMatchPanel && (
          <OnScreenPlaylistMatchPanelWrapper
            showHeaderAtBottom={showHeaderAtBottom}
          >
            <PlaylistMatchPanel
              teams={teams}
              allActions={allActions}
              players={players}
              matchId={currentAction.matchId}
              currentAction={currentAction}
              videoState={{ playing: videoPlaying }}
              handleSeekTo={handleSeekTo}
              playlistState={playlistState}
              dispatchPlaylistState={() => {}}
              dispatchVideoState={() => {}}
              setMatch={() => {}}
            />
          </OnScreenPlaylistMatchPanelWrapper>
        )}
      </ContentContainer>
    </Container>
  );
};

export default PlaylistPlayer;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: ${(props) => props.width}px;
  background-color: ${(props) => props.theme.colours.darkAccentBackground};
  user-select: none;
  margin: 0 auto;
  position: relative;
`;

const VideoContainer = styled.div`
  ${(props) =>
    !props.showHeaderAtBottom && {
      position: "absolute",
      top: 0,
      right: 0,
    }};
  display: flex;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  margin: 0 auto;
`;

const ContentContainer = styled.div`
  display: flex;
  width: 100%;
  position: relative;
  width: ${(props) => props.width}px;
  height: ${(props) => (props.showHeaderAtBottom ? "600px" : null)};
  margin: 0 auto;
  z-index: 555555;
`;

const OnScreenPlaylistPlayersWrapper = styled.div`
  display: flex;
  position: absolute;
  top: ${(props) => (props.showHeaderAtBottom ? 0 : "44px")};
  transform: ${(props) =>
    props.showHeaderAtBottom ? "translateY(-100%)" : ""};
  right: 0;
  z-index: 1000000;
  background-color: ${(props) =>
    props.showDarkBackground ? props.theme.colours.blackOpacity80 : ""};
`;

const OnScreenPlaylistActionsWrapper = styled.div`
  display: flex;
  position: absolute;
  top: 0;
  left: ${(props) => props.positionX}px;
  z-index: 1000000;
  width: 300px;
  transform: ${(props) =>
    props.showHeaderAtBottom ? "translate(-50%, -100%)" : "translateX(-50%)"};
  background-color: ${(props) => props.theme.colours.blackOpacity80};
`;

const OnScreenPlaylistMatchesWrapper = styled.div`
  display: flex;
  position: absolute;
  top: 0;
  left: ${(props) => props.positionX}px;
  z-index: 1000000;
  width: 300px;
  transform: ${(props) =>
    props.showHeaderAtBottom ? "translate(-50%, -100%)" : "translateX(-50%)"};
  background-color: ${(props) => props.theme.colours.blackOpacity80};
`;

const OnScreenPlaylistMatchPanelWrapper = styled.div`
  display: flex;
  position: ${(props) => (props.showHeaderAtBottom ? "static" : "absolute")};
  padding-top: ${(props) => (props.showHeaderAtBottom ? "44px" : 0)};
  top: 44px;
  right: 0;
  z-index: 1000000;
  width: 600px;
  height: 600px;
  margin: 0 auto;
`;

const OnScreenSettingsWrapper = styled.div`
  display: flex;
  position: absolute;
  top: ${(props) => (props.showHeaderAtBottom ? 0 : "44px")};
  right: 0;
  z-index: 1000000;
  background-color: ${(props) =>
    props.showDarkBackground ? props.theme.colours.blackOpacity80 : ""};
  transform: ${(props) =>
    props.showHeaderAtBottom ? "translateY(-100%)" : ""};
  background-color: ${(props) =>
    props.showDarkBackground ? props.theme.colours.blackOpacity80 : ""};
`;

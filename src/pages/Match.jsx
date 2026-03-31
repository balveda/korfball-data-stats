import React, { useEffect, useState, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';

import { ToastContainer, toast, Slide } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.min.css';

import MatchPanel from '../components/MatchPanel';
import MatchHeader from '../components/MatchHeader';
import MatchVideo from './../components/MatchVideo';
import InputWizzard from '../components/wizzard/InputWizzard';
import OnScreenModalContainer from '../components/common/OnScreenModalContainer';
import KeyboardLayout from '../components/KeyboardLayout';
import NavigationController from './../components/NavigationController';

import SEO from '../components/common/HelmetSEO';

import { useUiState, useDispatchUiState } from '../context/UiContext';
import useFetch from '../hooks/useFetch';
import useAllActions from '../hooks/useAllActions';
import useVideoState from './../hooks/useVideoState';
import useActionIndex from './../hooks/useActionIndex';
import usePlaylist from './../hooks/usePlaylist';
import usePlayers from './../hooks/usePlayers';
import useTeams from './../hooks/useTeams';
import useWizzardState from '../hooks/useWizzardState';
import { useMatchCaptureLocalData } from '../hooks/useMatchCaptureLocalData';

import {
  processPlaylistProgress,
  processVideoSkipMode,
  processSeekTo,
} from './../utils/videoStateFunctions';

import loadMatchDataAndProcess from '../utils/loadMatchDataAndProcess';

import { processMatchKeyPress } from '../utils/keyDownFunctions';

import {
  createBaseAction,
  getActionTimingObject,
  getScores,
} from '../utils/wizzardFunctions';

import { handleGetLivePendingSubs } from '../utils/matchCaptureHelperFunctions';

import { saveMatch } from '../api/apiFunctions';

import {
  TOGGLE_SHOW_EDIT_ACTION_PANEL,
  TOGGLE_SHOW_KEYBOARD_SHORTCUTS,
  TOGGLE_SHOW_PENDING_SUBS,
} from '../context/uiStateTypes';

import {
  PROCESS_WIZZARD_COMMAND,
  RESET_WIZZARD,
} from './../hooks/wizzardTypes';

import { SET_BASE_WIZZARD_STATE } from './../hooks/liveCapture/useLiveWizzardStateTypes';
import OnScreenVerticalMenu from '../components/OnScreenVerticalMenu';
import PendingSubsTable from '../components/wizzard/PendingSubsTable';
import {
  TOGGLE_SHOW_WIZZARD_MENU,
  HIDE_WIZZARD,
} from './../context/uiStateTypes';
import WizzardMenu from './../components/wizzard/WizzardMenu';
import EditActionPanel from './../components/EditActionPanel';

import {
  UPDATE_CURRENT_ACTION_INDEX,
  SAVE_NEW_ACTION,
} from '../hooks/allActionsTypes';

import {
  SET_MATCH_VIDEO_START_TIME,
  RESET_LAST_KEY_COMMAND,
} from './../hooks/videoStateTypes';

const LOCAL_KEY = 'korf-data-match-data';

const Match = ({ pageMode }) => {
  const { matchId } = useParams();
  const fetchUrl = `/api/match/${pageMode}/${matchId}`;
  const { response } = useFetch(fetchUrl);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const { allActions, dispatchAllActions } = useAllActions([]);
  const [match, setMatch] = useState();
  const [competition, setCompetition] = useState();

  const {
    matchViewMode,
    showPendingSubs,
    showWizzardMenu,
    showKeyboardShortcuts,
    showEditActionPanel,
    editActionPanelActionId,
    hideWizzard,
    showOnScreenSidePanel,
  } = uiState;

  const [videoState, dispatchVideoState] = useVideoState(pageMode);
  const { currentActionIndex, dispatchCurrentActionIndex } = useActionIndex(0);
  const { playlistState, dispatchPlaylistState } = usePlaylist();
  const [pendingSubs, setPendingSubs] = useState([]);
  const [teams, dispatchTeams] = useTeams();
  const [players, dispatchPlayers] = usePlayers();
  const [localData, dispatchLocalData] = useMatchCaptureLocalData({
    localKey: LOCAL_KEY,
  });
  const [keyEvent, setKeyEvent] = useState(null);
  const { currentNavigationTeamId, currentNavigationType } = videoState;

  const lastSeekNotification = useRef();
  const [wizzardState, dispatchWizzardState] = useWizzardState();

  // load data in teams, match, players, actions, and create first action
  useEffect(() => {
    if (response && response.error) {
      navigate('/page-not-found');
      return;
    }
    if (response && !teams) {
      loadMatchDataAndProcess({
        pageMode,
        searchParams,
        dispatchUiState,
        dispatchVideoState,
        dispatchCurrentActionIndex,
        dispatchAllActions,
        dispatchPlaylistState,
        response,
        setPendingSubs,
        setMatch,
        dispatchPlayers,
        dispatchTeams,
        setCompetition,
      });
    }
  }, [
    dispatchAllActions,
    dispatchCurrentActionIndex,
    dispatchPlayers,
    dispatchPlaylistState,
    dispatchTeams,
    dispatchUiState,
    dispatchVideoState,
    response,
    teams,
    uiState,
    pageMode,
    navigate,
    searchParams,
  ]);

  const handleSeekTo = useCallback(
    ({ seekToTime, seekNotification }) => {
      const newSeekNotification = processSeekTo({
        seekToTime,
        seekNotification,
        videoState,
        dispatchVideoState,
        timeNow: Date.now(),
        lastSeekNotificationObject: lastSeekNotification.current,
      });
      if (newSeekNotification) {
        lastSeekNotification.current = newSeekNotification;
      }
    },
    [dispatchVideoState, videoState],
  );

  // set video start time if not set and playlist is playing
  useEffect(() => {
    if (playlistState.playlistPlaying && !videoState.videoStartTime) {
      if (playlistState.playlistMarkers.length) {
        dispatchVideoState({
          type: SET_MATCH_VIDEO_START_TIME,
          payload: {
            videoStartTime: playlistState.playlistMarkers[0].seekTo,
          },
        });
      }
    }
  }, [
    dispatchVideoState,
    playlistState.playlistMarkers,
    playlistState.playlistPlaying,
    videoState.videoStartTime,
  ]);

  // update current actionIndex by videoTime and check or auto-skip or playlist skip
  useEffect(() => {
    const { playedSeconds, videoStartTime, skipWhenClockStopped, videoReady } =
      videoState;
    if (!playedSeconds || !videoStartTime || !videoReady) return;
    const actionIndexAtVideoTime = allActions.reduce((acc, val) => {
      return val.createdAt <= playedSeconds ? val.actionIndex : acc;
    }, null);

    const recentSkipNotification = videoState.seekNotifications.find(
      (n) => Date.now() - n.seekRealTime < 1000,
    );

    if (playlistState.playlistPlaying && !recentSkipNotification) {
      const playlistSkipNotification = processPlaylistProgress({
        playlistState,
        videoState,
        dispatchPlaylistState,
        dispatchVideoState,
        timeNow: Date.now(),
        lastSeekNotificationObject: lastSeekNotification.current,
      });
      if (playlistSkipNotification) {
        lastSeekNotification.current = playlistSkipNotification;
      }
    } else {
      if (
        skipWhenClockStopped &&
        playedSeconds > videoStartTime + 5 &&
        currentActionIndex
      ) {
        const skipWhenStoppedSeekNotification = processVideoSkipMode({
          playlistState,
          currentActionIndex,
          videoState,
          allActions,
          dispatchVideoState,
          timeNow: Date.now(),
          lastSeekNotificationObject: lastSeekNotification.current,
        });
        if (skipWhenStoppedSeekNotification) {
          lastSeekNotification.current = skipWhenStoppedSeekNotification;
        }
      }
    }

    if (
      allActions.length &&
      actionIndexAtVideoTime &&
      actionIndexAtVideoTime !== currentActionIndex
    ) {
      dispatchCurrentActionIndex({
        type: UPDATE_CURRENT_ACTION_INDEX,
        payload: {
          value: actionIndexAtVideoTime,
          source: 'update by videoTime',
        },
      });
    }
  }, [
    allActions,
    currentActionIndex,
    dispatchCurrentActionIndex,
    dispatchPlaylistState,
    dispatchVideoState,
    match,
    playlistState,
    videoState,
  ]);

  // listen for matchComplete and saveMatch -- COULD MOVE TO WIZZARD?
  useEffect(() => {
    if (pageMode !== 'capture') {
      return;
    }
    const lastAction = allActions.length
      ? allActions[allActions.length - 1]
      : null;
    if (
      match &&
      !match.matchComplete &&
      lastAction &&
      lastAction.matchComplete
    ) {
      const updatedMatch = { ...match, matchComplete: true };
      saveMatch({
        match: updatedMatch,
      });
      setMatch(updatedMatch);
    }

    if (
      match &&
      !match.startTeamId &&
      lastAction &&
      lastAction.actionType === 'startTeam'
    ) {
      const updatedMatch = { ...match, startTeamId: lastAction.startTeamId };
      saveMatch({
        match: updatedMatch,
      });
      setMatch(updatedMatch);
    }
  }, [allActions, match, pageMode]);

  // create base action in wizzard state after reset of wizzardState
  useEffect(() => {
    if (pageMode !== 'capture') {
      return;
    }
    if (
      allActions &&
      wizzardState &&
      !wizzardState.length &&
      allActions.length
    ) {
      dispatchWizzardState({
        type: SET_BASE_WIZZARD_STATE,
        payload: {
          wizzardState: [
            createBaseAction({
              match,
              actions: allActions,
              competition,
            }),
          ],
        },
      });
    }
  }, [
    allActions,
    match,
    dispatchAllActions,
    wizzardState,
    dispatchWizzardState,
    competition,
    pageMode,
  ]);

  // moved from useWizzardState
  useEffect(() => {
    if (pageMode !== 'capture') {
      return;
    }
    if (
      allActions &&
      wizzardState &&
      allActions.length > 0 &&
      wizzardState.length
    ) {
      const newAction = wizzardState[wizzardState.length - 1];
      const lastAction = allActions[allActions.length - 1];
      if (newAction.isForcedActionType && wizzardState.length === 1) {
        dispatchWizzardState({
          type: PROCESS_WIZZARD_COMMAND,
          payload: {
            teams,
            match,
            allActions,
            wizzardCommand: newAction.isForcedActionType,
            createdAt: lastAction.createdAt,
          },
        });
      }
      if (newAction && lastAction.actionIndex !== newAction.actionIndex - 1) {
        dispatchWizzardState({
          type: RESET_WIZZARD,
        });
      }
      if (newAction && newAction.saveAction) {
        const actionTimingObject = getActionTimingObject({
          newAction,
          actions: allActions,
        });
        const scores = getScores({ actions: [...allActions, newAction] });
        dispatchAllActions({
          type: SAVE_NEW_ACTION,
          payload: {
            value: {
              ...newAction,
              ...actionTimingObject,
              ...scores,
              actionNotComplete: false,
            },
          },
        });
      }
    }
  }, [
    wizzardState,
    dispatchAllActions,
    allActions,
    dispatchWizzardState,
    teams,
    match,
    pageMode,
  ]);

  const showToast = ({ toastText }) => {
    if (toastText) {
      toast(toastText, {
        position: 'bottom-right',
        hideProgressBar: false,
        pauseOnHover: true,
        draggable: false,
        autoClose: 1000,
      });
    }
  };

  useEffect(() => {
    if (keyEvent) {
      setKeyEvent(null);
      processMatchKeyPress({
        keyEvent,
        videoState,
        showToast,
        allActions,
        currentActionIndex,
        wizzardState,
        dispatchWizzardState,
        dispatchVideoState,
        handleSeekTo,
        handleGetLivePendingSubs,
        pageMode,
        dispatchUiState,
        timeNow: Date.now(),
        currentNavigationTeamId,
        currentNavigationType,
        match,
        setPendingSubs,
        teams,
        players,
        competition,
      });
    }
  }, [
    allActions,
    competition,
    currentActionIndex,
    currentNavigationTeamId,
    currentNavigationType,
    dispatchAllActions,
    dispatchPlayers,
    dispatchUiState,
    dispatchVideoState,
    dispatchWizzardState,
    handleSeekTo,
    keyEvent,
    match,
    pageMode,
    players,
    teams,
    videoState,
    wizzardState,
  ]);

  const onMatchKeyUp = useCallback(() => {
    dispatchVideoState({ type: RESET_LAST_KEY_COMMAND });
    if (hideWizzard) {
      dispatchUiState({ type: HIDE_WIZZARD, payload: { hideWizzard: false } });
    }
  }, [dispatchUiState, dispatchVideoState, hideWizzard]);

  const onMatchKeyDown = (event) => {
    setKeyEvent({
      code: event.code,
      ctrlKey: event.ctrlKey,
      altKey: event.altKey,
      repeat: event.repeat,
    });
  };

  useEffect(() => {
    window.addEventListener('keydown', onMatchKeyDown);
    window.addEventListener('keyup', onMatchKeyUp);
    return () => {
      window.removeEventListener('keydown', onMatchKeyDown);
      window.removeEventListener('keyup', onMatchKeyUp);
    };
  }, [onMatchKeyUp]);

  return (
    <Container showContentInColumn={uiState.showContentInColumn}>
      {match && (
        <SEO
          title={match.matchName}
          description={match.matchDescription}
          url={window.document.location}
        />
      )}
      {match && (
        <MatchHeader
          allActions={allActions}
          videoState={videoState}
          match={match}
          dispatchVideoState={dispatchVideoState}
          currentActionIndex={currentActionIndex}
          teams={teams}
          playlistState={playlistState}
          handleSeekTo={handleSeekTo}
          dispatchPlaylistState={dispatchPlaylistState}
          players={players}
        />
      )}
      <ContentWrapper showContentInColumn={uiState.showContentInColumn}>
        <LeftSide videoWidth={uiState.videoWidth}>
          <VideoWrapper
            videoHeight={uiState.videoHeight}
            videoWidth={uiState.videoWidth}
          >
            {match && wizzardState && pageMode === 'capture' && (
              <InputWizzard
                match={match}
                teams={teams}
                players={players}
                allActions={allActions}
                videoState={videoState}
                dispatchVideoState={dispatchVideoState}
                wizzardState={wizzardState}
                dispatchWizzardState={dispatchWizzardState}
                currentActionIndex={currentActionIndex}
                pendingSubs={pendingSubs}
                handleSeekTo={handleSeekTo}
                hideWizzard={hideWizzard}
                localData={localData}
                competition={competition}
                setPendingSubs={setPendingSubs}
              />
            )}
            {true && (
              <MatchVideo
                match={match}
                uiState={uiState}
                dispatchUiState={dispatchUiState}
                videoState={videoState}
                dispatchVideoState={dispatchVideoState}
                allActions={allActions}
              >
                {showPendingSubs && (
                  <OnScreenModalContainer
                    headerText="pending substitutions"
                    closeFunction={() =>
                      dispatchUiState({ type: TOGGLE_SHOW_PENDING_SUBS })
                    }
                  >
                    <PendingSubsTable
                      pendingSubs={pendingSubs}
                      players={players}
                      teams={teams}
                      wizzardState={wizzardState}
                      dispatchWizzardState={dispatchWizzardState}
                      videoState={videoState}
                      allActions={allActions}
                    />
                  </OnScreenModalContainer>
                )}
                {showKeyboardShortcuts && (
                  <OnScreenModalContainer
                    headerText="keyboard shortcuts"
                    closeFunction={() =>
                      dispatchUiState({ type: TOGGLE_SHOW_KEYBOARD_SHORTCUTS })
                    }
                  >
                    <KeyboardLayout />
                  </OnScreenModalContainer>
                )}
                {showEditActionPanel && editActionPanelActionId && (
                  <OnScreenModalContainer
                    headerText="Last recorded action"
                    closeFunction={() =>
                      dispatchUiState({
                        type: TOGGLE_SHOW_EDIT_ACTION_PANEL,
                        payload: { editActionId: null },
                      })
                    }
                  >
                    <EditActionPanel
                      match={match}
                      teams={teams}
                      dispatchTeams={dispatchTeams}
                      players={players}
                      dispatchPlayers={dispatchPlayers}
                      allActions={allActions}
                      dispatchAllActions={dispatchAllActions}
                      videoState={videoState}
                      dispatchWizzardState={dispatchVideoState}
                      handleSeekTo={handleSeekTo}
                      currentActionIndex={currentActionIndex}
                      competition={competition}
                    />
                  </OnScreenModalContainer>
                )}
                {showWizzardMenu && match && pageMode === 'capture' && (
                  <OnScreenModalContainer
                    headerText="capture settings menu"
                    closeFunction={() =>
                      dispatchUiState({ type: TOGGLE_SHOW_WIZZARD_MENU })
                    }
                  >
                    <WizzardMenu
                      match={match}
                      setMatch={setMatch}
                      allActions={allActions}
                      currentActionIndex={currentActionIndex}
                      videoState={videoState}
                      handleSeekTo={handleSeekTo}
                      pendingSubs={pendingSubs}
                      teams={teams}
                      dispatchWizzardState={dispatchWizzardState}
                      setPendingSubs={setPendingSubs}
                      players={players}
                      dispatchTeams={dispatchTeams}
                      localData={localData}
                      dispatchLocalData={dispatchLocalData}
                      competition={competition}
                      dispatchVideoState={dispatchVideoState}
                    />
                  </OnScreenModalContainer>
                )}
              </MatchVideo>
            )}
            {match && matchViewMode === 'onScreen' && (
              <OnScreenVerticalMenu
                videoState={videoState}
                pageMode={pageMode}
              />
            )}
            {match && matchViewMode === 'onScreen' && showOnScreenSidePanel && (
              <MatchPanel
                teams={teams}
                allActions={allActions}
                players={players}
                currentActionIndex={currentActionIndex}
                match={match}
                videoState={videoState}
                dispatchVideoState={dispatchVideoState}
                handleSeekTo={handleSeekTo}
                playlistState={playlistState}
                dispatchPlaylistState={dispatchPlaylistState}
                setMatch={setMatch}
                pageMode={pageMode}
              />
            )}
          </VideoWrapper>
          {match && matchViewMode === 'withSidePanel' && (
            <NavigationController
              videoState={videoState}
              dispatchVideoState={dispatchVideoState}
              currentActionIndex={currentActionIndex}
              match={match}
              teams={teams}
              allActions={allActions}
              playlistState={playlistState}
              handleSeekTo={handleSeekTo}
              atBottom={true}
            />
          )}
        </LeftSide>
        {match && matchViewMode === 'withSidePanel' && (
          <RightSideMatchPanelWrapper>
            <MatchPanel
              teams={teams}
              allActions={allActions}
              players={players}
              currentActionIndex={currentActionIndex}
              match={match}
              videoState={videoState}
              dispatchVideoState={dispatchVideoState}
              handleSeekTo={handleSeekTo}
              playlistState={playlistState}
              dispatchPlaylistState={dispatchPlaylistState}
              setMatch={setMatch}
              pageMode={pageMode}
            />
          </RightSideMatchPanelWrapper>
        )}
      </ContentWrapper>

      <ToastWrapper position="bottom-right" transition={Slide} />
    </Container>
  );
};
export default Match;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  position: relative;
  height: ${(props) => (props.showContentInColumn ? '100%' : '100vh')};
  width: 100%;
  max-width: 100vw;
  color: ${(props) => props.theme.colours.mainColour};
  overflow: ${(props) => (props.showContentInColumn ? null : 'hidden')};
`;

const ContentWrapper = styled.div`
  display: flex;
  flex-direction: ${(props) => (props.showContentInColumn ? 'column' : 'row')};
  height: 100%;
  align-items: flex-start;
  padding-top: ${(props) => (props.showContentInColumn ? '10px' : 0)};
  padding-bottom: ${(props) => (props.showContentInColumn ? '10px' : '')};
  position: relative;
  width: 100%;
`;

const LeftSide = styled.div`
  display: flex;
  flex-direction: column;
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity5};
  padding-bottom: 5px;
  position: relative;
  margin: 0 auto;
`;

const RightSideMatchPanelWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding-right: 5px;
  height: calc(100vh - 42px);
`;

const VideoWrapper = styled.div`
  display: flex;
  width: ${(props) => props.videoWidth}px;
  height: ${(props) => props.videoHeight}px;
  position: relative;
`;

const ToastWrapper = styled(ToastContainer).attrs({})`
  .Toastify__toast-container {
  }
  .Toastify__toast {
    background: black;
    color: white;
    font-size: 18px;
    z-index: 200;
  }
  .Toastify__toast--error {
  }
  .Toastify__toast--warning {
  }
  .Toastify__toast--success {
  }
  .Toastify__toast-body {
  }
  .Toastify__progress-bar {
    visibility: hidden;
  }
`;

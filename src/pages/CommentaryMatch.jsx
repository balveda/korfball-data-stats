import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { useParams } from 'react-router-dom';

import { Audio } from 'react-loader-spinner';
import SEO from '../components/common/HelmetSEO';

import { useUiState } from '../context/UiContext';

import CommentaryMatchPanels from 'components/commentary/CommentaryMatchPanels';

import useCommentaryTeams from '../hooks/commentary/useCommentaryTeams';

import {
  getWkApiMatch,
  getCommentaryMatchWkData,
  getLiveMatchData,
  getTaggedMatchId,
} from '../api/apiFunctions';

import {
  handleGetLiveApiData,
  getActionsFromWorldKorfball,
} from '../utils/commentaryHelperFunctions';

import { useAsync } from 'hooks/useAsync';

import {
  AUTO_UPDATE_INTERVALS,
  TAGGED_MATCH_AUTO_UPDATE_INTERVAL,
  WKDATA_AUTO_UPDATE_INTERVAL,
} from '../data/commentaryConstants';

const CommentaryMatch = () => {
  const { matchId: rawMatchId, screenMode } = useParams();
  const matchId = parseInt(rawMatchId);
  const uiState = useUiState();
  const apiTimer = useRef(null);
  const wkDataTimer = useRef(null);
  const liveDataTimer = useRef(null);
  const [match, setMatch] = useState();
  const [teams, dispatchTeams] = useCommentaryTeams();
  const [players, setPlayers] = useState([]);
  const [commentaryStatus, setCommentaryStatus] = useState({ status: 'empty' });
  const [wkData, setWkData] = useState();
  const [actions, setActions] = useState([]);
  const [taggedMatchId, setTaggedMatchId] = useState();
  const [autoUpdateInterval, setAutoUpdateInterval] = useState(
    AUTO_UPDATE_INTERVALS[1],
  );

  const { run: runGetActionsFromWorldKorfball } = useAsync();
  const { run: runGetCommentaryMatchWkData } = useAsync();
  const [errorMessage, setErrorMessage] = useState();
  const [showFullScreen, setShowFullScreen] = useState(false);

  const goals = teams.length > 0 ? teams[0].score + teams[1].score : 0;
  if (match) {
    match.phase = Number.parseInt((goals % 4) - (goals % 4) / 2);
  }
  const responsiveShowFullScreen = showFullScreen || uiState.windowWidth < 100;

  useEffect(() => {
    if (match && !wkData) {
      runGetCommentaryMatchWkData(getCommentaryMatchWkData({ matchId })).then(
        (result) => {
          if (result.error) {
            setErrorMessage('Data could not be loaded');
          } else {
            const wkPlayers = result.players;
            wkPlayers.map((player) => {
              player.matchesStats = [
                ...player.matchesStats.sort((a, b) =>
                  b.matchId > a.matchId ? -1 : 1,
                ),
              ];
              return player;
            });
            setWkData({ ...result, players: wkPlayers });
          }
        },
      );
    }
  }, [match, matchId, runGetCommentaryMatchWkData, wkData]);

  const checkForTaggedMatch = ({ wkMatchId }) => {
    getTaggedMatchId({
      wkMatchId,
    }).then((result) => {
      if (result?.taggedMatchId) {
        setTaggedMatchId(result.taggedMatchId);
      }
    });
  };

  useEffect(() => {
    if (!match) {
      if (screenMode) {
        setShowFullScreen(true);
      }
      handleGetLiveApiData({
        matchId,
        dispatchTeams,
        getWkApiMatch,
        getLiveMatchData,
        checkForTaggedMatch,
        setPlayers,
        setActions,
        setMatch,
        setCommentaryStatus,
        handleSetAutoUpdateInterval,
        actions,
        timeDataReceived: Date.now() / 1000,
        autoUpdateInterval,
        setErrorMessage,
      });
    }
  }, [actions, autoUpdateInterval, dispatchTeams, match, matchId, screenMode]);

  const handleRefreshFromWorldKorfball = useCallback(() => {
    getActionsFromWorldKorfball({
      setCommentaryStatus,
      runGetActionsFromWorldKorfball,
      setActions,
      setMatch,
      match,
      players,
      teams,
      matchId,
      timeDataReceived: Date.now() / 1000,
      setPlayers,
    });
  }, [match, matchId, players, runGetActionsFromWorldKorfball, teams]);

  useEffect(() => {
    if (autoUpdateInterval) {
      if (!match?.finished) {
        apiTimer.current = setInterval(() => {
          handleRefreshFromWorldKorfball();
        }, autoUpdateInterval);
      }
    }
    return () => clearInterval(apiTimer.current);
  }, [autoUpdateInterval, handleRefreshFromWorldKorfball, match?.finished]);

  console.log(wkData);

  useEffect(() => {
    if (wkData && wkData.players?.length === 0) {
      wkDataTimer.current = setInterval(() => {
        runGetCommentaryMatchWkData(getCommentaryMatchWkData({ matchId })).then(
          (result) => {
            if (result.error) {
              setErrorMessage('Data could not be loaded');
            } else {
              const wkPlayers = result.players;
              wkPlayers.map((player) => {
                player.matchesStats = [
                  ...player.matchesStats.sort((a, b) =>
                    b.matchId > a.matchId ? -1 : 1,
                  ),
                ];
                return player;
              });
              setWkData({ ...result, players: wkPlayers });
            }
          },
        );
      }, WKDATA_AUTO_UPDATE_INTERVAL);
    }
    return () => clearInterval(wkDataTimer.current);
  }, [matchId, runGetCommentaryMatchWkData, wkData]);

  useEffect(() => {
    if (
      players.length &&
      !taggedMatchId &&
      !match?.finished &&
      actions.length < 5
    ) {
      liveDataTimer.current = setInterval(() => {
        checkForTaggedMatch({ wkMatchId: matchId });
      }, TAGGED_MATCH_AUTO_UPDATE_INTERVAL);
    }
    return () => clearInterval(liveDataTimer.current);
  }, [actions.length, match?.finished, matchId, players.length, taggedMatchId]);

  const handleSetAutoUpdateInterval = (newInterval) => {
    setAutoUpdateInterval(newInterval);
  };

  const matchName = match
    ? `${teams.find((t) => t.teamId === match.homeTeamId)?.teamName} - ${
        teams.find((t) => t.teamId === match.awayTeamId)?.teamName
      }`
    : '';

  if (errorMessage) {
    return (
      <Container>
        <ErrorMessage>{errorMessage}</ErrorMessage>
      </Container>
    );
  }

  return (
    <Container showFullScreen={responsiveShowFullScreen}>
      {match && (
        <SEO
          title={matchName}
          description={match.matchDescription}
          url={window.document.location}
        />
      )}
      {!match && uiState.windowHeight && (
        <CentreWrapper
          windowHeight={uiState.windowHeight}
          windowWidth={uiState.windowWidth}
        >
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
      )}
      {match && wkData && (
        <CommentaryMatchPanels
          match={match}
          taggedMatchId={taggedMatchId}
          players={players}
          actions={actions}
          wkData={wkData}
          dispatchTeams={dispatchTeams}
          teams={teams}
          handleRefreshFromWorldKorfball={handleRefreshFromWorldKorfball}
          errorMessage={errorMessage}
          setCommentaryStatus={setCommentaryStatus}
          autoUpdateInterval={autoUpdateInterval}
          handleSetAutoUpdateInterval={handleSetAutoUpdateInterval}
          commentaryStatus={commentaryStatus}
          setShowFullScreen={setShowFullScreen}
          showFullScreen={showFullScreen}
        />
      )}
    </Container>
  );
};

export default CommentaryMatch;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
  background-color: ${(props) => props.theme.commentary.colours.mainBackground};
  padding: 0;
  align-items: flex-start;
  flex-grow: 1;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  margin: 0 auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  width: 100%;
  overflow-x: hidden;

  padding-right: ${(props) => (props.showFullScreen ? null : '20px')};
`;

const ErrorMessage = styled.div`
  display: flex;
  width: 100%;
  height: 60px;
  margin-top: 100px;
  justify-content: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  opacity: 0.7;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: ${(props) => props.windowHeight / 2 - 50}px;
  left: ${(props) => props.windowWidth / 2 - 50}px;
`;

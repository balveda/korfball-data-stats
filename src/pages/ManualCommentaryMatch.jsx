import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { useParams } from 'react-router-dom';

import { nanoid } from 'nanoid';
import { Audio } from 'react-loader-spinner';

import SEO from '../components/common/HelmetSEO';

import { useUiState, useDispatchUiState } from '../context/UiContext';

import ManualCommentarySideDrawer from '../components/commentary/base/ManualCommentarySideDrawer';
import ManualCommentaryHeader from '../components/commentary/base/ManualCommentaryHeader';
import ManualCommentaryFullScreenHeader from '../components/commentary/ManualCommentaryFullScreenHeader';
import ManualCommentaryTeamPlayers from '../components/commentary/ManualCommentaryTeamPlayers';
import ManualCommentaryScoreboard from '../components/commentary/ManualCommentaryScoreboard';
import ManualCommentaryEditPlayer from '../components/commentary/ManualCommentaryEditPlayer';
import ManualCommentarySubInModal from '../components/commentary/ManualCommentarySubInModal';

import ConfirmationDialog from '../components/common/ConfirmationDialog';
import Backdrop from '../components/commentary/base/Backdrop';

import { useCommentaryLocalData } from '../hooks/commentary/useCommentaryLocalData';

import useCommentaryTeams from '../hooks/commentary/useCommentaryTeams';

import useKeyboard from '../hooks/useKeyboard';

import { commentaryPlayersSortObjects } from '../data/commentaryPlayersSortObjects';

import {
  saveCommentaryPlayer,
  deleteCommentaryPlayer,
  getManualCommentaryMatch,
} from '../api/apiFunctions';

import { REVERSE_TEAMS } from '../hooks/teamsTypes';

import {
  SET_SHOW_GENDER_ICONS,
  SET_SHOW_TEAM_LOGOS,
  SAVE_SORT_OBJECT,
  SORT_PLAYERS,
  SAVE_SUB_ACTION,
  ADD_TEAM_GOAL,
  DELETE_TEAM_GOAL,
  SHOW_TEAM_COLOURS,
} from '../hooks/commentary/commentaryDataTypes';

import {
  sortPlayers,
  saveTeamToCommentaryData,
} from '../utils/commentaryHelperFunctions';

import {
  handleGetManualCommentaryMatch,
  processKeyDownManualCommentaryMatch,
  getNumberOfSlots,
} from '../utils/manualCommentaryHelperFunctions';

import {
  MANUAL_COMMENTARY_DATA_LOCAL_KEY,
  INITIAL_SHOW_GENDER_ICON,
  INITIAL_SHOW_TEAM_COLOURS,
} from '../data/commentaryConstants';

import { SET_SELECTED_COMMENTARY_MATCH_TAB_ID } from '../context/uiStateTypes';

const ManualCommentaryMatch = () => {
  const { matchId, screenMode } = useParams();
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const currentTotalGoals = useRef(0);

  const [match, setMatch] = useState();
  const [teams, dispatchTeams] = useCommentaryTeams();
  const [players, setPlayers] = useState([]);

  const [selectedSlot, setSelectedSlot] = useState(null);

  const [attackTeamId, setAttackTeamId] = useState(null);
  const [activePlayer, setActivePlayer] = useState(null);
  const [deletePlayer, setDeletePlayer] = useState(null);
  const [pendingSub, setPendingSub] = useState(null);
  const [commentaryData, dispatchCommentaryData] = useCommentaryLocalData({
    localKey: MANUAL_COMMENTARY_DATA_LOCAL_KEY,
    showGenderIcons: INITIAL_SHOW_GENDER_ICON,
    showTeamColours: INITIAL_SHOW_TEAM_COLOURS,
  });

  const commentaryMatch = commentaryData.manualMatches.find(
    (m) => m.matchId === matchId,
  );
  const [sideDrawerOpen, setSideDrawerOpen] = useState(false);

  const [showFullScreen, setShowFullScreen] = useState(false);
  const [showInputControls, setShowInputControls] = useState(false);
  const [showMatchData, setShowMatchData] = useState(false);
  const [confirmationDialogType, setConfirmationDialogType] = useState('');
  const [confirmationQuestion, setConfirmationQuestion] = useState('');
  const [keyEvent, setKeyEvent] = useState(null);
  const [switchTeamAttackDefenceTeamId, setSwitchTeamAttackDefenceTeamId] =
    useState(null);

  const currentPlayersSortObject = commentaryData.currentPlayersSortObject;
  const sortByGender = currentPlayersSortObject.first === 'playerGender';

  const goals = teams.length > 0 ? teams[0].score + teams[1].score : 0;

  if (match) {
    match.phase = Number.parseInt((goals % 4) - (goals % 4) / 2);
  }

  const responsiveShowFullScreen = showFullScreen || uiState.windowWidth < 100;

  const numberOfSelectSlots = match
    ? getNumberOfSlots({
        teams,
        attackTeamId,
        match,
        players,
        pendingSub,
      })
    : 0;

  useEffect(() => {
    if (!match) {
      if (screenMode) {
        setShowFullScreen(true);
      }
      handleGetManualCommentaryMatch({
        matchId,
        dispatchTeams,
        setPlayers,
        setMatch,
        getManualCommentaryMatch,
        setShowInputControls,
        dispatchCommentaryData,
        setAttackTeamId,
        sortPlayers,
        currentPlayersSortObject,
      });
    }
  }, [
    currentPlayersSortObject,
    dispatchCommentaryData,
    dispatchTeams,
    match,
    matchId,
    screenMode,
  ]);

  const toggleSideDrawer = () => {
    if (!showFullScreen) {
      setSideDrawerOpen((state) => !state);
    }
  };

  const handleConfirmationDialogResult = (confirm) => {
    if (confirm) {
      switch (confirmationDialogType) {
        case 'switchTeamAttackDefence':
          processSwitchTeamAttackDefence();
          break;
        case 'deletePlayer':
          processDeletePlayer();
          break;
        default:
      }
    }
    cleanUpConfirmationDialog();
  };

  const handleSavePlayer = useCallback(
    (player) => {
      console.log('handleSavePlayer');
      saveCommentaryPlayer(player);
      if (players.find((p) => p.playerId === player.playerId)) {
        setPlayers((state) => [
          ...state.map((p) => {
            if (p.playerId === player.playerId) {
              return player;
            } else {
              return p;
            }
          }),
        ]);
      } else {
        setPlayers((state) => [...state, player]);
      }
    },
    [players],
  );

  const handleSetPendingSub = useCallback(
    (subObject) => {
      if (subObject.playerInId && subObject.targetDivision) {
        const playerIn = players.find(
          (player) => player.playerId === subObject.playerInId,
        );
        handleSavePlayer({
          ...playerIn,
          divisionLabel: subObject.targetDivision,
        });
        setPendingSub(null);
        setShowMatchData(false);
        dispatchCommentaryData({
          type: SAVE_SUB_ACTION,
          payload: {
            subAction: {
              ...subObject,
              actionId: nanoid(),
              actionType: 'subAction',
              matchId,
            },
          },
        });
      } else {
        if (subObject.playerInId && subObject.playerOutId) {
          dispatchCommentaryData({
            type: SAVE_SUB_ACTION,
            payload: {
              subAction: {
                ...subObject,
                actionId: nanoid(),
                actionType: 'subAction',
                matchId,
              },
            },
          });
          const playerOut = players.find(
            (player) => player.playerId === subObject.playerOutId,
          );
          const playerIn = players.find(
            (player) => player.playerId === subObject.playerInId,
          );
          const playerInDivisionLabel = playerIn.divisionLabel;
          const playerOutDivisionLabel = playerOut.divisionLabel;

          playerIn.divisionLabel = playerOutDivisionLabel;
          playerOut.divisionLabel = playerInDivisionLabel;
          handleSavePlayer({
            ...playerIn,
            divisionLabel: playerOutDivisionLabel,
          });
          handleSavePlayer({
            ...playerOut,
            divisionLabel: playerInDivisionLabel,
          });
          setPendingSub(null);
        } else {
          setSelectedSlot(null);
          setPendingSub(subObject);
          setShowMatchData(false);
        }
      }
    },
    [dispatchCommentaryData, handleSavePlayer, matchId, players],
  );

  const cleanUpConfirmationDialog = () => {
    setConfirmationQuestion('');
    setConfirmationDialogType('');
    setDeletePlayer(null);
  };

  const handleSaveTeam = (team) => {
    saveTeamToCommentaryData({
      team,
      dispatchTeams,
      dispatchCommentaryData,
      saveToServer: true,
    });
  };

  const processDeletePlayer = () => {
    deleteCommentaryPlayer(deletePlayer.playerId);
    setPlayers((state) => [
      ...state.filter((p) => p.playerId !== deletePlayer.playerId),
    ]);
  };

  const handleDeletePlayer = (player) => {
    setDeletePlayer(player);
    setConfirmationQuestion(
      `Are you sure you want to delete player ${player.shirtNumber} ${player.playerName}?`,
    );
    setConfirmationDialogType('deletePlayer');
  };

  const handleAddPlayer = ({ teamId, playerGender }) => {
    const homeTeamId = teams[0].teamId;
    const player = {
      playerId: nanoid(),
      teamId,
      playerName: `New ${playerGender} player`,
      shirtInteger: 0,
      playerGender,
      divisionLabel: teamId === homeTeamId ? 'homeSub' : 'awaySub',
      matchId: matchId,
    };
    setActivePlayer(player);
  };

  const handleSwitchTeamAttackDefence = (teamId) => {
    const team = teams.find((t) => t.teamId === teamId);
    setSwitchTeamAttackDefenceTeamId(teamId);
    setConfirmationQuestion(
      `Are you sure you want to switch attack/defence for ${team.teamName}?`,
    );
    setConfirmationDialogType('switchTeamAttackDefence');
  };

  const processSubFromAttackSelectSlot = useCallback(() => {
    if (!pendingSub && selectedSlot) {
      const attackPlayers = players.filter((player) => {
        const playerRole = player.divisionLabel.substring(4, 5);
        return match
          ? ((match.phase === 0 && playerRole === 'A') ||
              (match.phase === 1 && playerRole === 'D')) &&
              player.teamId === attackTeamId
          : false;
      });
      if (attackPlayers[selectedSlot - 1]) {
        handleSetPendingSub({
          playerOutId: attackPlayers[selectedSlot - 1].playerId,
          playerOutDivisionLabel: attackPlayers[selectedSlot - 1].divisionLabel,
        });
      }
    }
  }, [
    attackTeamId,
    handleSetPendingSub,
    match,
    pendingSub,
    players,
    selectedSlot,
  ]);

  const processSwitchTeamAttackDefence = () => {
    const switchPlayers = [...players]
      .filter(
        (p) =>
          p.teamId === switchTeamAttackDefenceTeamId &&
          ['A', 'D'].includes(p.divisionLabel.substring(4, 5)),
      )
      .map((player) => {
        const playerRole = player.divisionLabel.substring(4, 5);
        const newDivisionLabel = `${player.divisionLabel.substring(0, 4)}${
          playerRole === 'A' ? 'D' : 'A'
        }`;
        return {
          ...player,
          divisionLabel: newDivisionLabel,
          startingDivision: newDivisionLabel,
        };
      });
    setPlayers((state) => [
      ...state.map((player) => {
        const switchPlayer = switchPlayers.find(
          (p) => p.playerId === player.playerId,
        );
        return switchPlayer ? switchPlayer : player;
      }),
    ]);
    switchPlayers.forEach((player) => {
      saveCommentaryPlayer(player);
    });
  };

  const processPendingSubSelectSlot = useCallback(() => {
    let subbingPlayer;
    if (pendingSub.playerOutId) {
      subbingPlayer = players.find(
        (p) => p.playerId === pendingSub.playerOutId,
      );
      const availablePlayers = players.filter(
        (player) =>
          player.divisionLabel ===
            `${subbingPlayer.divisionLabel.substring(0, 4)}Sub` &&
          player.playerGender === subbingPlayer.playerGender,
      );

      const playerIn = availablePlayers[selectedSlot - 1];
      if (playerIn) {
        handleSetPendingSub({ ...pendingSub, playerInId: playerIn.playerId });
      } else {
        console.error('error trying to complete substitution');
      }
    } else {
      subbingPlayer = players.find((p) => p.playerId === pendingSub.playerInId);
      const availablePlayers = players.filter((player) => {
        return (
          player.divisionLabel !==
            `${subbingPlayer.divisionLabel.substring(0, 4)}Sub` &&
          player.teamId === subbingPlayer.teamId &&
          player.playerId !== subbingPlayer.playerId &&
          player.playerGender === subbingPlayer.playerGender
        );
      });
      const playerOut = availablePlayers[selectedSlot - 1];
      if (playerOut) {
        handleSetPendingSub({ ...pendingSub, playerOutId: playerOut.playerId });
      } else {
        console.error('error trying to complete substitution');
      }
    }
  }, [handleSetPendingSub, pendingSub, players, selectedSlot]);

  const processTeamGoalUpDown = useCallback(
    ({ teamId, actionType, actionId }) => {
      if (commentaryMatch) {
        if (actionType === ADD_TEAM_GOAL) {
          dispatchCommentaryData({
            type: actionType,
            payload: { teamId, actionId, matchId },
          });
        }
        if (actionType === DELETE_TEAM_GOAL) {
          const teamGoals = commentaryMatch.actions.filter(
            (a) => a.goal && a.teamId === teamId,
          );
          if (teamGoals.length) {
            const goalToBeDelete = teamGoals[teamGoals.length - 1];
            dispatchCommentaryData({
              type: actionType,
              payload: { actionId: goalToBeDelete.actionId, matchId },
            });
          }
        }
      }
    },
    [commentaryMatch, dispatchCommentaryData, matchId],
  );

  const processSubListSelectSlot = useCallback(() => {
    const attackTeamSubDivisionLabel = teams.length
      ? teams[0].teamId === attackTeamId
        ? 'homeSub'
        : 'awaySub'
      : '';
    const subPlayers = players.filter((player) => {
      return player.divisionLabel === attackTeamSubDivisionLabel;
    });
    if (subPlayers[selectedSlot - 1]) {
      handleSetPendingSub({
        playerInId: subPlayers[selectedSlot - 1].playerId,
      });
    }
  }, [attackTeamId, handleSetPendingSub, players, selectedSlot, teams]);

  const handleChangeCurrentPlayersSortObject = (sortObject) => {
    dispatchCommentaryData({
      type: SAVE_SORT_OBJECT,
      payload: { sortObject },
    });

    setPlayers((state) => sortPlayers({ players: [...state], sortObject }));
    dispatchCommentaryData({
      type: SORT_PLAYERS,
      payload: { matchId },
    });
  };

  const handleSetActivePlayer = (player) => {
    setPendingSub(null);
    setActivePlayer(players.find((p) => player.playerId === p.playerId));
  };

  const handleCloseActivePlayer = () => {
    setActivePlayer(null);
  };

  const handleSwitchTeamSidesClick = () => {
    dispatchTeams({
      type: REVERSE_TEAMS,
    });
  };

  const handleSetAttackTeamId = (teamId) => {
    setAttackTeamId(teamId);
    setSelectedSlot(null);
  };

  const handleToggleAttackTeam = useCallback(() => {
    if (match) {
      setAttackTeamId(
        attackTeamId === match.homeTeamId ? match.awayTeamId : match.homeTeamId,
      );
    }
  }, [attackTeamId, match]);

  const toggleInputControls = () => {
    setShowInputControls((current) => !current);
  };

  const tabs = uiState.commentaryMatchTabs;
  const selectedTopLevelTab = tabs.find((t) => t.selected);

  const handleTabTopLevelTabId = useCallback(
    (direction) => {
      window.scrollTo(0, 0);
      const selectedTabIndex = uiState.commentaryMatchTabs
        .map((t) => t.tabId)
        .indexOf(selectedTopLevelTab.tabId);
      let newTabIndex;
      switch (direction) {
        case 'left':
          newTabIndex =
            selectedTabIndex === 0
              ? uiState.commentaryMatchTabs.length - 1
              : selectedTabIndex - 1;
          break;
        case 'right':
          newTabIndex =
            selectedTabIndex === uiState.commentaryMatchTabs.length - 1
              ? 0
              : selectedTabIndex + 1;
          break;
        default:
      }

      dispatchUiState({
        type: SET_SELECTED_COMMENTARY_MATCH_TAB_ID,
        payload: { tabId: uiState.commentaryMatchTabs[newTabIndex].tabId },
      });
    },
    [dispatchUiState, selectedTopLevelTab.tabId, uiState.commentaryMatchTabs],
  );

  const handleToggleShowFullScreen = useCallback(() => {
    if (!showFullScreen) {
      setPendingSub(null);
      setActivePlayer(null);
      setShowInputControls(false);
    }
    setShowFullScreen((state) => !state);
  }, [showFullScreen]);

  useEffect(() => {
    if (keyEvent) {
      processKeyDownManualCommentaryMatch({
        keyEvent,
        setSideDrawerOpen,
        sideDrawerOpen,
        setPendingSub,
        setActivePlayer,
        setShowFullScreen,
        setSelectedSlot,
        setShowInputControls,
        processTeamGoalUpDown,
        attackTeamId,
        matchId,
        handleToggleAttackTeam,
        handleToggleShowFullScreen,
        processSubFromAttackSelectSlot,
        pendingSub,
        processPendingSubSelectSlot,
        selectedSlot,
        processSubListSelectSlot,

        numberOfSelectSlots,
        handleTabTopLevelTabId,
      });
      setKeyEvent(null);
    }
  }, [
    attackTeamId,
    handleTabTopLevelTabId,
    handleToggleAttackTeam,
    handleToggleShowFullScreen,
    keyEvent,
    matchId,
    numberOfSelectSlots,
    pendingSub,
    processPendingSubSelectSlot,
    processSubFromAttackSelectSlot,
    processSubListSelectSlot,
    processTeamGoalUpDown,
    selectedSlot,
    sideDrawerOpen,
  ]);

  const onKeyDown = (event) => {
    if (!activePlayer && !event.ctrlKey) {
      event.preventDefault();
    }
    if (!activePlayer) {
      setKeyEvent({
        code: event.code,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        repeat: event.repeat,
      });
    }
  };

  useKeyboard(onKeyDown);

  const handleChangeShowGenderIcons = (state) => {
    dispatchCommentaryData({ type: SET_SHOW_GENDER_ICONS, payload: state });
  };

  const handleChangeShowTeamLogos = (state) => {
    dispatchCommentaryData({ type: SET_SHOW_TEAM_LOGOS, payload: state });
  };

  const handleChangeShowColours = (state) => {
    dispatchCommentaryData({ type: SHOW_TEAM_COLOURS, payload: state });
  };

  // move
  const replacePlayerNamesWithLocalStorage = (players) => {
    return players.map((player) => {
      const commentaryPlayer = commentaryData.players.find(
        (p) => p.playerId === player.playerId,
      );
      if (commentaryPlayer) {
        player.playerName = commentaryPlayer.playerName;
        player.shirtInteger = commentaryPlayer.shirtInteger;
      }

      const commentaryMatch = commentaryData.manualMatches.find(
        (m) => m.matchId === matchId,
      );
      if (commentaryMatch) {
        player.goals = commentaryMatch.actions.reduce((acc, val) => {
          return val.playerId === player.playerId ? acc + 1 : acc;
        }, 0);
      }

      return player;
    });
  };

  replacePlayerNamesWithLocalStorage(players);

  // move
  const processTeamsWithLocalStorage = () => {
    return teams.map((team) => {
      const commentaryTeam = commentaryData.teams.find(
        (t) => t.teamId === team.teamId,
      );

      const commentaryMatch = commentaryData.manualMatches.find(
        (m) => m.matchId === matchId,
      );
      if (commentaryMatch) {
        team.score = commentaryMatch.actions.reduce((acc, val) => {
          return val.teamId === team.teamId ? acc + 1 : acc;
        }, 0);
      }

      if (commentaryTeam) {
        team.colour = commentaryTeam.colour;
        team.textColour = commentaryTeam.textColour;
      }
      return team;
    });
  };

  processTeamsWithLocalStorage();
  // move
  const toggleAttackTeamIdOnScoreChange = () => {
    if (goals && currentTotalGoals.current !== goals) {
      currentTotalGoals.current = goals;
      handleToggleAttackTeam();
    }
  };
  toggleAttackTeamIdOnScoreChange();

  const showElement = (elementName) => {
    switch (elementName) {
      case 'dashboard':
        return selectedTopLevelTab.tabId === 'dashboard';
      case 'history':
        return selectedTopLevelTab.tabId === 'history';
      case 'players':
        return selectedTopLevelTab.tabId === 'players';
      case 'feed':
        return selectedTopLevelTab.tabId === 'feed';
      case 'liveMatch':
        return selectedTopLevelTab.tabId === 'liveMatch';
      case 'help':
        return selectedTopLevelTab.tabId === 'help';
      default:
        return false;
    }
  };

  const matchName = match
    ? `${teams.find((t) => t.teamId === match.homeTeamId)?.teamName} - ${
        teams.find((t) => t.teamId === match.awayTeamId)?.teamName
      }`
    : '';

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
      <ManualCommentarySideDrawer
        sideDrawerOpen={sideDrawerOpen}
        toggleSideDrawer={toggleSideDrawer}
        handleSwitchTeamSidesClick={handleSwitchTeamSidesClick}
        teams={teams}
        dispatchTeams={dispatchTeams}
        autoUpdateInterval={null}
        commentaryData={commentaryData}
        dispatchCommentaryData={dispatchCommentaryData}
        handleSaveTeam={handleSaveTeam}
        match={match}
        players={players}
        showFullScreen={responsiveShowFullScreen}
        handleChangeShowGenderIcons={handleChangeShowGenderIcons}
        toggleInputControls={toggleInputControls}
        currentPlayersSortObject={currentPlayersSortObject}
        playersSortObjects={commentaryPlayersSortObjects}
        handleChangeCurrentPlayersSortObject={
          handleChangeCurrentPlayersSortObject
        }
        handleChangeShowTeamLogos={handleChangeShowTeamLogos}
        handleChangeShowColours={handleChangeShowColours}
      />
      {sideDrawerOpen && <Backdrop closeFunction={toggleSideDrawer} />}

      {match && (
        <>
          {showElement('liveMatch') && !responsiveShowFullScreen && (
            <ManualCommentaryHeader
              toggleSideDrawer={toggleSideDrawer}
              showFullScreen={responsiveShowFullScreen}
              handleToggleShowFullScreen={handleToggleShowFullScreen}
              match={match}
              getActionsFromWorldKorfball={() => {}}
              commentaryStatus={null}
              autoUpdateInterval={null}
              handleSwitchTeamSidesClick={handleSwitchTeamSidesClick}
              commentaryData={commentaryData}
              showInputControls={showInputControls}
              toggleInputControls={toggleInputControls}
              processTeamGoalUpDown={processTeamGoalUpDown}
              handleToggleAttackTeam={handleToggleAttackTeam}
              setShowMatchData={setShowMatchData}
              showMatchData={showMatchData}
            />
          )}
          {responsiveShowFullScreen && (
            <ManualCommentaryFullScreenHeader
              handleToggleAttackTeam={handleToggleAttackTeam}
              setShowFullScreen={setShowFullScreen}
              showFullScreen={responsiveShowFullScreen}
              teams={teams}
              attackTeamId={attackTeamId}
              actions={[]}
              matchType="manual"
              processTeamGoalUpDown={processTeamGoalUpDown}
              showTeamColours={commentaryData.showTeamColours}
            />
          )}
          {!showFullScreen && match && teams.length > 0 && (
            <ManualCommentaryScoreboard
              match={match}
              teams={teams}
              handleSetAttackTeamId={handleSetAttackTeamId}
              attackTeamId={attackTeamId}
              matchType="manual"
              processTeamGoalUpDown={processTeamGoalUpDown}
              showInputControls={showInputControls}
            />
          )}

          {showElement('liveMatch') &&
            match &&
            teams.length > 0 &&
            players.length > 0 &&
            attackTeamId && (
              <ManualCommentaryTeamPlayers
                match={match}
                teams={teams}
                players={players}
                actions={[]}
                pendingSub={pendingSub}
                handleSetPendingSub={handleSetPendingSub}
                showInputControls={showInputControls}
                attackTeamId={attackTeamId}
                handleSetActivePlayer={handleSetActivePlayer}
                showFullScreen={responsiveShowFullScreen}
                activePlayer={activePlayer}
                handleDeletePlayer={handleDeletePlayer}
                handleAddPlayer={handleAddPlayer}
                matchType="manual"
                commentaryData={commentaryData}
                handleSavePlayer={handleSavePlayer}
                sortByGender={sortByGender}
                selectedSlot={selectedSlot}
                processTeamGoalUpDown={processTeamGoalUpDown}
                dispatchCommentaryData={dispatchCommentaryData}
                handleSwitchTeamAttackDefence={handleSwitchTeamAttackDefence}
                handleShowPlayer={() => {}}
              />
            )}
        </>
      )}
      {pendingSub && (
        <ManualCommentarySubInModal
          handleSetPendingSub={handleSetPendingSub}
          players={players}
          pendingSub={pendingSub}
          setPendingSub={setPendingSub}
          teams={teams}
          showInputControls={showInputControls}
          match={match}
          showFullScreen={responsiveShowFullScreen}
          handleSetActivePlayer={handleSetActivePlayer}
          selectedSlot={selectedSlot}
          commentaryData={commentaryData}
          handleSavePlayer={handleSavePlayer}
          dispatchCommentaryData={dispatchCommentaryData}
        />
      )}

      {activePlayer && (
        <ManualCommentaryEditPlayer
          players={players}
          teams={teams}
          activePlayer={activePlayer}
          handleCloseActivePlayer={handleCloseActivePlayer}
          commentaryData={commentaryData}
          dispatchCommentaryData={dispatchCommentaryData}
          handleSavePlayer={handleSavePlayer}
          matchType="manual"
          showFullScreen={responsiveShowFullScreen}
        />
      )}

      {confirmationDialogType && confirmationQuestion && (
        <ConfirmationDialog
          confirmationFunction={handleConfirmationDialogResult}
          confirmationQuestion={confirmationQuestion}
        />
      )}
    </Container>
  );
};

export default ManualCommentaryMatch;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
  background-color: ${(props) => props.theme.commentary.colours.mainBackground};
  padding: 0;
  align-items: flex-start;
  min-height: 100vh;
  height: ${(props) => (props.showFullScreen ? '100vh' : 'null')};
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  margin: 0 auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  width: 100%;
  @media (${(props) => props.theme.device.mobileL}) {
    width: 100%;
  }
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: ${(props) => props.windowHeight / 2 - 50}px;
  left: ${(props) => props.windowWidth / 2 - 50}px;
`;

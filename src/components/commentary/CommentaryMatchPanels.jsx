import React, { useState, useEffect, useRef, useCallback } from "react";
import styled from "styled-components";

import { Audio } from "react-loader-spinner";
import SEO from "../common/HelmetSEO";

import { useUiState, useDispatchUiState } from "../../context/UiContext";

import CommentarySideDrawer from "./base/CommentarySideDrawer";
import Backdrop from "./base/Backdrop";
import CommentaryHeader from "./base/CommentaryHeader";
import CommentaryFullScreenHeader from "./CommentaryFullScreenHeader";
import WkCommentaryTeamPlayers from "./WkCommentaryTeamPlayers";
import CommentaryScoreboard from "./CommentaryScoreboard";
import CommentaryActions from "./CommentaryActions";
import CommentaryEditPlayer from "./CommentaryEditPlayer";
import CommentaryMainMenu from "./CommentaryMainMenu";
import CommentaryHelp from "./CommentaryHelp";
import CommentaryPlayersList from "./CommentaryPlayersList";
import CommentaryWkPlayerModal from "./CommentaryWkPlayerModal";
import CommentaryDashboard from "./CommentaryDashboard";
import CommentaryMatchHistory from "./CommentaryMatchHistory";
import CommentaryWkTeamModal from "./CommentaryWkTeamModal";
import CompactCommentaryMatch from "./CompactCommentaryMatch";

import useCommentaryActions from "../../hooks/commentary/useCommentaryActions";
import useKeyboard from "../../hooks/useKeyboard";
import { useAsync } from "../../hooks/useAsync";

import { commentaryPlayersSortObjects } from "../../data/commentaryPlayersSortObjects";
import {
  sortPlayers,
  processKeyDownCommentaryMatch,
  replacePlayerNamesWithLocalStorage,
  replaceTeamColoursWithLocalStorage,
  saveTeamToCommentaryData,
} from "../../utils/commentaryHelperFunctions";
import { createMatchPeriodObjectsFromActions } from "../../utils/createCommentaryFunctions";

import { useCommentaryLocalData } from "../../hooks/commentary/useCommentaryLocalData";
import { saveCommentaryPlayer } from "api/apiFunctions";

import { REVERSE_TEAMS } from "../../hooks/teamsTypes";
import {
  SET_SHOW_GENDER_ICONS,
  SET_SHOW_TEAM_LOGOS,
  SAVE_SORT_OBJECT,
  SORT_PLAYERS,
  SHOW_TEAM_COLOURS,
  SET_SHOW_NOTIFICATIONS,
} from "../../hooks/commentary/commentaryDataTypes";
import { COMMENTARY_DATA_LOCAL_KEY } from "../../data/commentaryConstants";
import { SET_SELECTED_COMMENTARY_MATCH_TAB_ID } from "../../context/uiStateTypes";

const CommentaryMatchPanels = ({
  match,
  players,
  actions,
  wkData,
  errorMessage,
  handleRefreshFromWorldKorfball,
  taggedMatchId,
  autoUpdateInterval,
  handleSetAutoUpdateInterval,
  setPlayers,
  commentaryStatus,
  setCommentaryStatus,
  teams,
  dispatchTeams,
  showFullScreen,
  setShowFullScreen,
}) => {
  const lastAction = actions.length ? actions[actions.length - 1] : null;
  const matchPeriods = lastAction
    ? createMatchPeriodObjectsFromActions({
        actions,
        lastAction,
        match: wkData.match,
      })
    : [];
  const [commentaryData, dispatchCommentaryData] = useCommentaryLocalData({
    localKey: COMMENTARY_DATA_LOCAL_KEY,
  });
  const matchId = match.matchId;
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const currentTotalGoals = useRef(0);
  const [featuredPlayer, setFeaturedPlayer] = useState(null);
  const [featuredTeam, setFeaturedTeam] = useState(null);
  const [editTeam, setEditTeam] = useState(null);
  const [commentaryActionsFilter, dispatchCommentaryActionsFilter] =
    useCommentaryActions({ filterView: "all", filterTeamId: null });
  const [attackTeamId, setAttackTeamId] = useState(match.homeTeamId);
  const [activePlayer, setActivePlayer] = useState(null);
  const [sideDrawerOpen, setSideDrawerOpen] = useState(false);
  const [showInputControls, setShowInputControls] = useState(false);
  const [keyEvent, setKeyEvent] = useState(null);
  const [forceOnlyTwoDivisions, setForceOnlyTwoDivisions] = useState(false);
  const { run: runGetActionsFromWorldKorfball } = useAsync();

  const currentPlayersSortObject = commentaryData.currentPlayersSortObject;
  const sortByGender = currentPlayersSortObject.first === "playerGender";

  const goals = teams.length > 0 ? teams[0].score + teams[1].score : 0;
  if (match) {
    match.phase = Number.parseInt((goals % 4) - (goals % 4) / 2);
  }
  const responsiveShowFullScreen = showFullScreen || uiState.windowWidth < 100;

  const handleSetForceTwoDivisions = (newState) => {
    setForceOnlyTwoDivisions(newState);
  };

  const handleShowPlayer = ({ playerId }) => {
    if (playerId) {
      setFeaturedPlayer(wkData.players.find((p) => p.playerId === playerId));
    }
  };

  const handleShowTeam = ({ teamId }) => {
    if (teamId) {
      setFeaturedTeam(teams.find((t) => t.teamId === teamId));
    }
  };

  const handleClosePlayer = () => {
    setFeaturedPlayer(null);
    setActivePlayer(null);
    setFeaturedTeam(null);
  };

  const handleCloseTeam = () => {
    setFeaturedPlayer(null);
    setActivePlayer(null);
    setFeaturedTeam(null);
  };

  const toggleSideDrawer = () => {
    setSideDrawerOpen((state) => !state);
  };

  const handleChangeCurrentPlayersSortObject = (sortObject) => {
    dispatchCommentaryData({
      type: SAVE_SORT_OBJECT,
      payload: { sortObject },
    });
    dispatchCommentaryData({
      type: SORT_PLAYERS,
      payload: { matchId },
    });
  };

  const handleSetActivePlayer = (player) => {
    setActivePlayer(
      players.length
        ? players.find((p) => player.playerId === p.playerId)
        : player
    );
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
  };

  const handleShowNotifications = (newShowNotifications) => {
    dispatchCommentaryData({
      type: SET_SHOW_NOTIFICATIONS,
      payload: { showNotifications: newShowNotifications },
    });
  };

  const handleToggleAttackTeam = useCallback(() => {
    if (match) {
      setAttackTeamId(
        attackTeamId === match.homeTeamId ? match.awayTeamId : match.homeTeamId
      );
    }
  }, [attackTeamId, match]);

  const toggleInputControls = () => {
    setShowInputControls((current) => !current);
  };

  const tabs = uiState.commentaryMatchTabs.filter((t) =>
    players.length ? true : !["dashboard", "players", "feed"].includes(t.tabId)
  );

  const selectedTopLevelTab = tabs.find((t) => t.selected)
    ? tabs.find((t) => t.selected)
    : tabs[0];
  tabs.map((t) => {
    t.selected = t.tabId === selectedTopLevelTab.tabId;
    return t;
  });

  const handleTabTopLevelTabId = useCallback(
    (direction) => {
      window.scrollTo(0, 0);
      const selectedTabIndex = uiState.commentaryMatchTabs
        .map((t) => t.tabId)
        .indexOf(selectedTopLevelTab.tabId);
      let newTabIndex;
      switch (direction) {
        case "left":
          newTabIndex =
            selectedTabIndex === 0
              ? uiState.commentaryMatchTabs.length - 1
              : selectedTabIndex - 1;
          break;
        case "right":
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
    [dispatchUiState, selectedTopLevelTab.tabId, uiState.commentaryMatchTabs]
  );

  const handleSavePlayer = useCallback(
    (player) => {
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
    [players, setPlayers]
  );

  const handleSaveTeam = (team) => {
    const saveToServer = false;
    saveTeamToCommentaryData({
      team,
      dispatchTeams,
      dispatchCommentaryData,
      saveToServer,
    });
    setEditTeam(null);
  };

  const handleToggleShowFullScreen = useCallback(() => {
    if (!showFullScreen) {
      setActivePlayer(null);
      setShowInputControls(false);
    }
    setShowFullScreen((state) => !state);
  }, [showFullScreen, setShowFullScreen]);

  useEffect(() => {
    if (keyEvent) {
      processKeyDownCommentaryMatch({
        keyEvent,
        setSideDrawerOpen,
        sideDrawerOpen,
        setActivePlayer,
        setShowFullScreen,
        setShowInputControls,
        handleRefreshFromWorldKorfball,
        handleToggleAttackTeam,
        handleToggleShowFullScreen,
        setFeaturedPlayer,
        setFeaturedTeam,
        handleTabTopLevelTabId,
        setCommentaryStatus,
        runGetActionsFromWorldKorfball,
        matchId,
      });
      setKeyEvent(null);
    }
  }, [
    handleRefreshFromWorldKorfball,
    handleTabTopLevelTabId,
    handleToggleAttackTeam,
    handleToggleShowFullScreen,
    keyEvent,
    matchId,
    runGetActionsFromWorldKorfball,
    sideDrawerOpen,
    setCommentaryStatus,
    setShowFullScreen,
  ]);

  const onKeyDown = (event) => {
    if (!editTeam && !activePlayer && !event.ctrlKey) {
      event.preventDefault();
    }
    if (!activePlayer && !editTeam) {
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

  replacePlayerNamesWithLocalStorage({
    players,
    localStoragePlayers: commentaryData.players,
  });

  replaceTeamColoursWithLocalStorage({
    teams,
    localStorageTeams: commentaryData.teams,
  });

  const toggleAttackTeamIdOnScoreChange = () => {
    if (goals && currentTotalGoals.current !== goals) {
      currentTotalGoals.current = goals;
      handleToggleAttackTeam();
    }
  };

  toggleAttackTeamIdOnScoreChange();

  const showElement = (elementName) => {
    switch (elementName) {
      case "compactMatch":
        return match && wkData && showFullScreen;
      case "liveMatchPanel":
        return (
          match &&
          commentaryData.showNotifications &&
          match &&
          actions.length > 0 &&
          showFullScreen &&
          wkData &&
          selectedTopLevelTab.tabId === "xxxdashboard"
        );

      case "notificationPanel":
        return (
          !responsiveShowFullScreen && actions?.length > 0 && match && wkData
        );
      case "commentaryScoreboard":
        return !showFullScreen;
      case "playerModal":
        return wkData && featuredPlayer && actions;
      case "teamModal":
        return wkData && featuredTeam && actions;
      case "activePlayer":
        return activePlayer;
      case "noData":
        return (
          match &&
          !featuredTeam &&
          players.length === 0 &&
          !["history"].includes(selectedTopLevelTab.tabId)
        );
      case "commentaryHeader":
        return (
          !responsiveShowFullScreen &&
          players.length > 0 &&
          match &&
          teams.length > 0 &&
          ["liveMatch"].includes(selectedTopLevelTab.tabId)
        );
      case "commentaryMainMenu":
        return !responsiveShowFullScreen && match;
      case "fullScreenHeader":
        return responsiveShowFullScreen && match && !showFullScreen;
      case "dashboard":
        return (
          selectedTopLevelTab.tabId === "dashboard" &&
          wkData &&
          match &&
          teams.length > 0 &&
          players.length > 0 &&
          attackTeamId
        );
      case "history":
        return (
          selectedTopLevelTab.tabId === "history" &&
          wkData &&
          match &&
          teams.length > 0 &&
          attackTeamId
        );
      case "players":
        return (
          selectedTopLevelTab.tabId === "players" &&
          wkData &&
          match &&
          teams.length > 0 &&
          players.length > 0 &&
          attackTeamId
        );
      case "feed":
        return (
          selectedTopLevelTab.tabId === "feed" &&
          match &&
          teams.length > 0 &&
          actions.length > 0
        );
      case "liveMatch":
        return (
          selectedTopLevelTab.tabId === "liveMatch" &&
          match &&
          teams.length > 0 &&
          players.length > 0 &&
          attackTeamId &&
          !showFullScreen
        );
      case "help":
        return selectedTopLevelTab.tabId === "help";
      default:
        return false;
    }
  };

  const handleSelectTopLevelTabId = (newTabId) => {
    setFeaturedPlayer(null);
    setFeaturedTeam(null);
    dispatchUiState({
      type: SET_SELECTED_COMMENTARY_MATCH_TAB_ID,
      payload: { tabId: newTabId },
    });
  };
  const matchName = match
    ? `${teams.find((t) => t.teamId === match.homeTeamId)?.teamName} - ${
        teams.find((t) => t.teamId === match.awayTeamId)?.teamName
      }`
    : "";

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
      <CommentarySideDrawer
        sideDrawerOpen={sideDrawerOpen}
        toggleSideDrawer={toggleSideDrawer}
        handleSwitchTeamSidesClick={handleSwitchTeamSidesClick}
        teams={teams}
        dispatchTeams={dispatchTeams}
        commentaryStatus={commentaryStatus}
        handleSetAutoUpdateInterval={handleSetAutoUpdateInterval}
        autoUpdateInterval={autoUpdateInterval}
        commentaryData={commentaryData}
        dispatchCommentaryData={dispatchCommentaryData}
        handleSaveTeam={handleSaveTeam}
        match={match}
        actions={actions}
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
        wkData={wkData}
        matchType="wkImport"
        taggedMatchId={taggedMatchId}
        handleShowNotifications={handleShowNotifications}
      />
      {sideDrawerOpen && <Backdrop closeFunction={toggleSideDrawer} />}
      {showElement("commentaryMainMenu") && (
        <CommentaryMainMenu
          handleSelectTopLevelTabId={handleSelectTopLevelTabId}
          tabs={tabs}
          toggleSideDrawer={toggleSideDrawer}
          handleRefreshFromWorldKorfball={handleRefreshFromWorldKorfball}
          commentaryStatus={commentaryStatus}
          match={match}
        />
      )}
      {showElement("compactMatch") && (
        <CompactCommentaryMatch
          match={match}
          players={players}
          actions={actions}
          wkData={wkData}
          errorMessage={errorMessage}
          handleRefreshFromWorldKorfball={handleRefreshFromWorldKorfball}
          taggedMatchId={taggedMatchId}
          autoUpdateInterval={autoUpdateInterval}
          handleSetAutoUpdateInterval={handleSetAutoUpdateInterval}
          commentaryStatus={commentaryStatus}
          setCommentaryStatus={setCommentaryStatus}
          teams={teams}
          dispatchTeams={dispatchTeams}
          showFullScreen={showFullScreen}
          setShowFullScreen={setShowFullScreen}
          commentaryData={commentaryData}
          dispatchCommentaryData={dispatchCommentaryData}
          toggleSideDrawer={toggleSideDrawer}
        >
          <CommentaryFullScreenHeader
            handleToggleAttackTeam={handleToggleAttackTeam}
            setShowFullScreen={setShowFullScreen}
            showFullScreen={responsiveShowFullScreen}
            teams={teams}
            attackTeamId={attackTeamId}
            actions={actions}
            processTeamGoalUpDown={() => {}}
            showTeamColours={commentaryData.showTeamColours}
          />
          <WkCommentaryTeamPlayers
            processTeamGoalUpDown={null}
            handleDeletePlayer={null}
            handleAddPlayer={null}
            match={match}
            teams={teams}
            players={sortPlayers({
              players: [...players],
              sortObject: currentPlayersSortObject,
            })}
            actions={actions}
            showInputControls={showInputControls}
            attackTeamId={attackTeamId}
            handleSetActivePlayer={handleSetActivePlayer}
            showFullScreen={responsiveShowFullScreen}
            activePlayer={activePlayer}
            matchType="wkImport"
            commentaryData={commentaryData}
            handleSavePlayer={handleSavePlayer}
            sortByGender={sortByGender}
            dispatchCommentaryData={dispatchCommentaryData}
            handleShowPlayer={handleShowPlayer}
            forceOnlyTwoDivisions={forceOnlyTwoDivisions}
          />
        </CompactCommentaryMatch>
      )}
      <InnerContainer>
        {showElement("commentaryScoreboard") && (
          <CommentaryScoreboard
            match={match}
            teams={teams}
            handleSetAttackTeamId={handleSetAttackTeamId}
            attackTeamId={attackTeamId}
            matchType="wkImport"
            processTeamGoalUpDown={() => {}}
            showInputControls={showInputControls}
            handleShowTeam={handleShowTeam}
          />
        )}
        {showElement("commentaryHeader") && (
          <CommentaryHeader
            forceOnlyTwoDivisions={forceOnlyTwoDivisions}
            handleSetForceTwoDivisions={handleSetForceTwoDivisions}
            handleToggleAttackTeam={handleToggleAttackTeam}
          />
        )}
        {showElement("dashboard") && (
          <CommentaryDashboard
            actions={actions}
            handleShowPlayer={handleShowPlayer}
            match={match}
            players={players}
            teams={teams}
            wkData={wkData}
            commentaryData={commentaryData}
            matchPeriods={matchPeriods}
          />
        )}
        {showElement("history") && (
          <CommentaryMatchHistory
            match={match}
            teams={teams}
            players={players}
            actions={actions}
            wkData={wkData}
            handleShowPlayer={handleShowPlayer}
            rankingObjects={wkData.rankingObjects}
          />
        )}
        {showElement("players") && (
          <CommentaryPlayersList
            commentaryData={commentaryData}
            match={match}
            teams={teams}
            players={players}
            actions={actions}
            wkData={wkData}
            commentaryActionsFilter={commentaryActionsFilter}
            dispatchCommentaryActionsFilter={dispatchCommentaryActionsFilter}
            handleShowPlayer={handleShowPlayer}
          />
        )}
        {showElement("fullScreenHeader") && (
          <CommentaryFullScreenHeader
            handleToggleAttackTeam={handleToggleAttackTeam}
            setShowFullScreen={setShowFullScreen}
            showFullScreen={responsiveShowFullScreen}
            teams={teams}
            attackTeamId={attackTeamId}
            actions={actions}
            processTeamGoalUpDown={() => {}}
            showTeamColours={commentaryData.showTeamColours}
          />
        )}
        {showElement("liveMatch") && (
          <LiveMatchWrapper>
            <WkCommentaryTeamPlayers
              selectedSlot={null}
              processTeamGoalUpDown={null}
              handleDeletePlayer={null}
              handleAddPlayer={null}
              match={match}
              teams={teams}
              players={sortPlayers({
                players: [...players],
                sortObject: currentPlayersSortObject,
              })}
              actions={actions}
              showInputControls={showInputControls}
              attackTeamId={attackTeamId}
              handleSetActivePlayer={handleSetActivePlayer}
              showFullScreen={responsiveShowFullScreen}
              activePlayer={activePlayer}
              matchType="wkImport"
              commentaryData={commentaryData}
              handleSavePlayer={handleSavePlayer}
              sortByGender={sortByGender}
              dispatchCommentaryData={dispatchCommentaryData}
              handleShowPlayer={handleShowPlayer}
              forceOnlyTwoDivisions={forceOnlyTwoDivisions}
            />
          </LiveMatchWrapper>
        )}
        {showElement("noData") && (
          <StatusMessage>Data not available yet</StatusMessage>
        )}
        {showElement("feed") && (
          <CommentaryActions
            actions={actions}
            teams={teams}
            players={players}
            match={match}
            commentaryActionsFilter={commentaryActionsFilter}
            dispatchCommentaryActionsFilter={dispatchCommentaryActionsFilter}
            showFullScreen={responsiveShowFullScreen}
            inline={true}
            commentaryData={commentaryData}
            handleShowPlayer={handleShowPlayer}
          />
        )}
        {showElement("activePlayer") && (
          <CommentaryEditPlayer
            players={players}
            teams={teams}
            activePlayer={activePlayer}
            handleCloseActivePlayer={handleCloseActivePlayer}
            commentaryData={commentaryData}
            dispatchCommentaryData={dispatchCommentaryData}
            handleSavePlayer={handleSavePlayer}
            matchType="wkImport"
            showFullScreen={responsiveShowFullScreen}
          />
        )}
        {showElement("help") && <CommentaryHelp matchType="wkImport" />}
        {showElement("teamModal") && (
          <CommentaryWkTeamModal
            competitionId={wkData.match.competitionId}
            teamUrl={featuredTeam.teamUrl}
            matchId={matchId}
            players={players}
            actions={actions}
            matchTeams={teams}
            closeFunction={handleCloseTeam}
            handleSaveTeam={handleSaveTeam}
            editTeam={editTeam}
            setEditTeam={setEditTeam}
          />
        )}
        {showElement("playerModal") && (
          <CommentaryWkPlayerModal
            playerUrl={featuredPlayer.playerUrl}
            competitionId={wkData.match.competitionId}
            closeFunction={handleClosePlayer}
            matchId={matchId}
            players={players}
            actions={actions}
            handleSetActivePlayer={handleSetActivePlayer}
          />
        )}
      </InnerContainer>
    </Container>
  );
};

export default CommentaryMatchPanels;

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
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
  width: 100%;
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

const StatusMessage = styled.div`
  display: flex;
  width: 100%;
  height: 60px;
  margin-top: 100px;
  justify-content: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  opacity: 0.7;
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  position: relative;
  ${"" /* flex-grow: 1; */}
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: ${(props) => props.windowHeight / 2 - 50}px;
  left: ${(props) => props.windowWidth / 2 - 50}px;
`;

const LiveMatchWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  position: relative;
  flex-shrink: 1;
`;

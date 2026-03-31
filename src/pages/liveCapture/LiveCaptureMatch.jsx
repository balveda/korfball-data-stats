import React, { useEffect, useState } from "react";
import styled from "styled-components";

import { useUiState, useDispatchUiState } from "../../context/UiContext";

import { useParams } from "react-router-dom";

import LiveCaptureScoreboard from "./LiveCaptureScoreboard";
import LiveCaptureWizzard from "./LiveCaptureWizzard";
import LiveCaptureActions from "./LiveCaptureActions";
import LiveCaptureSettings from "./LiveCaptureSettings";
import LiveCaptureMatchPlayers from "./LiveCaptureMatchPlayers";
import LiveCaptureActionEdit from "./LiveCaptureActionEdit";
import useLiveCaptureLocalData from "../../hooks/liveCapture/useLiveCaptureLocalData";
import useLiveWizzardState from "../../hooks/liveCapture/useLiveWizzardState";
import useMatchTimer from "hooks/liveCapture/useMatchTimer";

import ConfirmationDialog from "../../components/common/ConfirmationDialog";
import Tabs from "../../components/common/Tabs";
import SEO from "../../components/common/HelmetSEO";

import { SET_LIVE_CAPTURE_MATCH_TAB_ID } from "context/uiStateTypes";
import { DELETE_LAST_ACTION } from "../../hooks/liveCapture/reducers/actionsReducerTypes";

const editableActionTypes = ["shot", "giveCard"];

const LiveCaptureMatch = () => {
  const { matchId } = useParams();
  const uiState = useUiState();
  const tabs = uiState.liveCaptureMatchTabs;
  const dispatchUiState = useDispatchUiState();
  const [editAction, setEditAction] = useState(null);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState(null);
  const [deleteActionId, setDeleteActionId] = useState();
  const { localData, dispatchLocalData } = useLiveCaptureLocalData();
  const match = localData.matches.find((m) => m.matchId === matchId);
  const { actions, teams, players } = match;

  const lastAction = actions.length ? actions[actions.length - 1] : null;

  const homeTeam = teams.find((t) => t.teamId === match.homeTeamId);
  const awayTeam = teams.find((t) => t.teamId === match.awayTeamId);

  const showTeamColours = match.configObjects.matchConfig.showTeamColours;

  const [showConfig, setShowConfig] = useState(false);

  const { matchTimeSeconds, clockRunning, setClockActions } = useMatchTimer({
    clockActions: actions,
  });

  useEffect(() => {
    window.dispatchEvent(new Event("storage"));
  }, []);

  const {
    wizzardState,
    dispatchWizzardState,
    newWizzardAction,
    currentInputIndex,
    wizzardCommands,
    allWizzardCommands,
    setWizzardStateMatch,
    setWizzardStateActions,
  } = useLiveWizzardState();

  useEffect(() => {
    setWizzardStateMatch(match);
    setWizzardStateActions(actions);
  }, [actions, match, setWizzardStateActions, setWizzardStateMatch]);

  const currentActionIndex = actions?.reduce(
    (acc, val) => (val.actionIndex > acc ? val.actionIndex : acc),
    0
  );

  const handleSelectTopLevelTabId = (newTabId) => {
    dispatchUiState({
      type: SET_LIVE_CAPTURE_MATCH_TAB_ID,
      payload: { tabId: newTabId },
    });
  };

  const handleDeleteAction = (action) => {
    setDeleteActionId(action.actionId);
    setDeleteConfirmationText(`Delete last action ${action.actionType}?`);
  };

  const handleConfirmDeleteAction = (confirm) => {
    if (confirm) {
      dispatchLocalData({
        type: DELETE_LAST_ACTION,
        payload: { matchId: match.matchId, deleteActionId },
      });
    }
    setDeleteActionId(null);
    setDeleteConfirmationText(null);
  };

  const selectedTopLevelTabId = tabs.find((t) => t.selected).tabId;

  if (!match) return <Container></Container>;

  const showElement = (elementId) => {
    switch (elementId) {
      case "input": {
        return !editAction && selectedTopLevelTabId === "input";
      }
      case "players": {
        return !editAction && selectedTopLevelTabId === "players";
      }
      case "settings": {
        return !editAction && showConfig;
      }
      case "actions": {
        return !editAction && selectedTopLevelTabId === "input";
      }
      case "editAction": {
        return editAction;
      }
      case "deleteConfirmationDialog": {
        return deleteConfirmationText && deleteActionId;
      }
      default:
        return false;
    }
  };

  return (
    <Container>
      {match && (
        <SEO
          title={`${homeTeam.teamName} - ${awayTeam.teamName}`}
          description={`${homeTeam.teamName} - ${awayTeam.teamName} korfball.io data capture`}
          url={window.document.location}
        />
      )}
      <Tabs
        tabs={tabs}
        setCurrentTabId={handleSelectTopLevelTabId}
        tabLevel={1}
      />
      <LiveCaptureScoreboard
        teams={teams}
        actions={actions}
        matchTimeSeconds={matchTimeSeconds}
        clockRunning={clockRunning}
        newAction={lastAction}
        match={match}
        dispatchWizzardState={dispatchWizzardState}
      />
      {showElement("editAction") && (
        <LiveCaptureActionEdit
          teams={teams}
          match={match}
          dispatchLocalData={dispatchLocalData}
          allActions={actions}
          players={players}
          editAction={editAction}
          setEditAction={setEditAction}
        />
      )}
      {showElement("settings") && (
        <LiveCaptureSettings
          teams={teams}
          match={match}
          dispatchLocalData={dispatchLocalData}
          dispatchWizzardState={dispatchWizzardState}
          matchId={matchId}
          setShowConfig={setShowConfig}
          showConfig={showConfig}
          showTeamColours={showTeamColours}
        />
      )}
      {showElement("input") && (
        <SectionWrapper>
          <LiveCaptureWizzard
            match={match}
            teams={teams}
            players={players}
            allActions={actions}
            currentActionIndex={currentActionIndex}
            dispatchLocalData={dispatchLocalData}
            verticalLayout={true}
            wizzardState={wizzardState}
            dispatchWizzardState={dispatchWizzardState}
            competition={{}}
            matchTimeSeconds={matchTimeSeconds}
            clockRunning={clockRunning}
            setClockActions={setClockActions}
            showTeamColours={showTeamColours}
            showConfig={showConfig}
            setShowConfig={setShowConfig}
            currentInputIndex={currentInputIndex}
            lastAction={lastAction}
            wizzardCommands={wizzardCommands}
            newWizzardAction={newWizzardAction}
            allWizzardCommands={allWizzardCommands}
          />
        </SectionWrapper>
      )}
      {showElement("players") && (
        <SectionWrapper>
          <LiveCaptureMatchPlayers
            match={match}
            teams={teams}
            players={players}
            actions={actions}
            currentActionIndex={currentActionIndex}
            dispatchLocalData={dispatchLocalData}
            verticalLayout={true}
            wizzardState={wizzardState}
            dispatchWizzardState={dispatchWizzardState}
            competition={{}}
            matchTimeSeconds={matchTimeSeconds}
            clockRunning={clockRunning}
            setClockActions={setClockActions}
          />
        </SectionWrapper>
      )}
      {showElement("actions") && (
        <ActionsWrapper>
          <LiveCaptureActions
            match={match}
            teams={teams}
            players={players}
            actions={actions}
            allActions={actions}
            setEditAction={setEditAction}
            editableActionTypes={editableActionTypes}
            handleDeleteAction={handleDeleteAction}
          />
        </ActionsWrapper>
      )}

      {showElement("deleteConfirmationDialog") && (
        <ConfirmationDialog
          confirmationFunction={handleConfirmDeleteAction}
          confirmationQuestion={deleteConfirmationText}
        />
      )}
    </Container>
  );
};

export default LiveCaptureMatch;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.mainBackground};
  height: 100vh;
  margin: 0 auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
`;

const SectionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`;

const ActionsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 600px;
  overflow-y: hidden;
  width: 100%;
`;

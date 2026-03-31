import React from "react";
import styled from "styled-components";

import { useUiState, useDispatchUiState } from "../context/UiContext";
import Tabs from "./common/Tabs";
import { SET_SELECTED_SUB_TAB_ID } from "./../context/uiStateTypes";
import { SET_SELECTED_TAB_ID } from "../context/uiStateTypes";
import SummaryPanel from "./SummaryPanel";
import PlayersPanel from "./PlayersPanel";
import DivisionsPanel from "./DivisionsPanel";
import MatchCharts from "./MatchCharts";
import ActionsTable from "./ActionsTable";
import PlaylistController from "./PlaylistController";
import ShotsLocations from "./shotsLocations/ShotsLocations";

const MatchPanel = ({
  teams,
  players,
  allActions,
  currentActionIndex,
  match,
  videoState,
  dispatchVideoState,
  handleSeekTo,
  playlistState,
  dispatchPlaylistState,
  dispatchAllActions,
  setMatch,
  dispatchTeams,
  pageMode,
}) => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const {
    matchViewMode,
    tabs: allTabs,
    showContentInColumn,
    hideMatchPanelTopLevelTabs,
  } = uiState;

  const tabs = allTabs.filter(
    (t) =>
      !pageMode || pageMode === "capture" || !t.hideWhenMatchViewModeNotCapture
  );

  const actions = allActions.filter((a) => a.actionIndex <= currentActionIndex);
  // const actions = allActions;

  const selectedTopLevelTab = tabs.find((t) => t.selected);

  if (!selectedTopLevelTab) return null;

  const selectedSecondLevelTab = selectedTopLevelTab.subTabs.find(
    (t) => t.selected
  );

  const selectedTabId = selectedTopLevelTab?.tabId;
  const selectedSubTabId = selectedSecondLevelTab?.subTabId;

  const handleSelectTopLevelTabId = (newTabId) => {
    dispatchUiState({
      type: SET_SELECTED_TAB_ID,
      payload: { tabId: newTabId },
    });
  };
  const handleSelectSecondLevelTabId = (newSubTabId) => {
    dispatchUiState({
      type: SET_SELECTED_SUB_TAB_ID,
      payload: { tabId: selectedTopLevelTab.tabId, subTabId: newSubTabId },
    });
  };

  const showElement = (elementName) => {
    switch (elementName) {
      case "summary":
        return selectedTabId === "stats" && selectedSubTabId === "summary";
      case "players":
        return selectedTabId === "stats" && selectedSubTabId === "players";
      case "divisions":
        return selectedTabId === "stats" && selectedSubTabId === "divisions";
      case "charts":
        return selectedTabId === "stats" && selectedSubTabId === "charts";
      case "actions":
        return selectedTabId === "stats" && selectedSubTabId === "actions";
      case "playlist":
        return selectedTabId === "playlist";
      case "shotsLocations":
        return selectedTabId === "enhance";

      default:
        return false;
    }
  };

  return (
    <Container
      positionStatic={matchViewMode === "withSidePanel"}
      showContentInColumn={showContentInColumn}
    >
      {!hideMatchPanelTopLevelTabs && (
        <Tabs
          tabs={tabs}
          setCurrentTabId={handleSelectTopLevelTabId}
          tabLevel={1}
          playlistState={playlistState}
        />
      )}
      <Tabs
        tabs={tabs}
        setCurrentTabId={handleSelectSecondLevelTabId}
        tabLevel={2}
        playlistState={playlistState}
      />
      <InnerContainer>
        {showElement("summary") && (
          <SummaryPanel actions={actions} teams={teams} match={match} />
        )}
        {showElement("players") && (
          <PlayersPanel
            actions={actions}
            allActions={allActions}
            teams={teams}
            players={players}
            showHeader={false}
          />
        )}
        {showElement("divisions") && (
          <DivisionsPanel
            actions={actions}
            allActions={allActions}
            teams={teams}
            currentActionIndex={currentActionIndex}
            basePlayers={players}
            showHeader={false}
          />
        )}
        {showElement("charts") && (
          <MatchCharts
            actions={actions}
            teams={teams}
            chartMinWidth={300}
            match={match}
            fullWidth={true}
            players={players}
            allowPlayFromShot={true}
            videoState={videoState}
            handleSeekTo={handleSeekTo}
            noScroll={false}
          />
        )}
        {showElement("actions") && (
          <ActionsTable
            match={match}
            teams={teams}
            players={players}
            actions={actions}
            allActions={allActions}
            handleSeekTo={handleSeekTo}
            videoState={videoState}
          />
        )}
        {showElement("playlist") && (
          <PlaylistController
            videoState={videoState}
            dispatchVideoState={dispatchVideoState}
            allActions={allActions}
            teams={teams}
            playlistState={playlistState}
            dispatchPlaylistState={dispatchPlaylistState}
            players={players}
            playlistTab={selectedSubTabId}
            match={match}
            handleSeekTo={handleSeekTo}
          />
        )}
        {showElement("shotsLocations") && (
          <ShotsLocations
            allActions={allActions}
            players={players}
            teams={teams}
            dispatchVideoState={dispatchVideoState}
            videoState={videoState}
            match={match}
            handleSeekTo={handleSeekTo}
            dispatchAllActions={dispatchAllActions}
            setMatch={setMatch}
            dispatchTeams={dispatchTeams}
          />
        )}
      </InnerContainer>
    </Container>
  );
};

export default MatchPanel;

const Container = styled.div`
  position: ${(props) => (props.positionStatic ? "static" : "absolute")};
  top: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 700px;
  height: ${(props) => (props.showContentInColumn ? "600px" : "100%")};
  overflow: ${(props) => (props.showContentInColumn ? null : "hidden")};
  z-index: 20110;
  padding-right: ${(props) => (!props.positionStatic ? "53px" : 0)};
  background-color: ${(props) =>
    !props.positionStatic ? props.theme.colours.matchPanelBackground : null};
  border-bottom-left-radius: 10px;
  flex-grow: 1;
`;

// const TabWrapper = styled.div`
//   display: flex;
//   flex-direction: column;
//   height: 70px;
// `;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  overflow-y: hidden;
`;

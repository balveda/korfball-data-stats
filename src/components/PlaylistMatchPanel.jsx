import React, { useEffect } from "react";
import styled from "styled-components";

import useFetch from "hooks/useFetch";

import MatchPanel from "./MatchPanel";
import { useDispatchUiState } from "context/UiContext";
import { HIDE_TOP_LEVEL_MATCH_TABS } from "context/uiStateTypes";
import { SET_SELECTED_TAB_ID } from "./../context/uiStateTypes";

const PlaylistMatchPanel = ({
  matchId,
  handleSeekTo,
  playlistState,
  dispatchPlaylistState,
  setMatch,
  currentAction,
}) => {
  const dispatchUiState = useDispatchUiState();
  const fetchUrl = `/api/match/view/${matchId}`;
  const { response } = useFetch(fetchUrl);
  useEffect(() => {
    dispatchUiState({
      type: HIDE_TOP_LEVEL_MATCH_TABS,
      payload: {
        hideMatchPanelTopLevelTabs: true,
      },
    });
    dispatchUiState({
      type: SET_SELECTED_TAB_ID,
      payload: {
        tabId: "stats",
      },
    });
  }, [dispatchUiState]);

  return (
    <Container>
      {response && currentAction && (
        <MatchPanel
          teams={response.teams}
          allActions={response.actions}
          players={response.players}
          match={response.match}
          currentActionIndex={currentAction.actionIndex}
          videoState={{}}
          dispatchVideoState={{}}
          handleSeekTo={handleSeekTo}
          playlistState={playlistState}
          dispatchPlaylistState={dispatchPlaylistState}
          setMatch={setMatch}
        />
      )}
    </Container>
  );
};

export default PlaylistMatchPanel;

const Container = styled.div`
  display: flex;
  width: 100%;
`;

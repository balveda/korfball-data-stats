import React from "react";
import styled from "styled-components";

import Tabs from "../components/common/Tabs";
import TaggedTeams from "../components/TaggedTeams";
import WkTeams from "../components/WkTeams";

import { useUiState, useDispatchUiState } from "context/UiContext";
import { SET_DATA_TYPE_TAB_ID } from "context/uiStateTypes";

const Teams = () => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const tabs = uiState.dataTypeTabs;

  const handleSelectTopLevelTabId = (newTabId) => {
    dispatchUiState({
      type: SET_DATA_TYPE_TAB_ID,
      payload: { tabId: newTabId },
    });
  };
  const selectedTopLevelTab = tabs.find((t) => t.selected);
  const selectedTopLevelTabId = selectedTopLevelTab
    ? selectedTopLevelTab.tabId
    : null;

  return (
    <Container>
      <Tabs
        tabs={tabs}
        setCurrentTabId={handleSelectTopLevelTabId}
        tabLevel={1}
      />
      {selectedTopLevelTabId === "tagged" && <TaggedTeams />}
      {selectedTopLevelTabId === "ikf" && <WkTeams />}
    </Container>
  );
};

export default Teams;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto 0 auto;
  padding-top: 50px;
  min-height: calc(100vh - 50px);
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  margin: 0 auto 0 auto;
  padding: 60px 5px 5px 5px;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
`;

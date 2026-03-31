import React, { useEffect, useState } from "react";
import styled from "styled-components";

import CustomScrollContainer from "components/common/CustomScrollContainer";
import CommentaryNotificationNavigation from "./CommentaryNotificationNavigation";
import CommentaryActionFactoidsList from "./CommentaryActionFactoidsList";
import CommentaryNotificationGoals from "./CommentaryNotificationGoals";
import CommentaryNotificationScoreboard from "./CommentaryNotificationScoreboard";
import CompactCommentaryMenu from "./CompactCommentaryMenu";
import CommentaryNotificationHistoryPanel from "./CommentaryNotificationHistoryPanel";
import CommentaryNotificationSummaryPanel from "./CommentaryNotificationSummaryPanel";
import CommentaryNotificationMatchPeriodControl from "./CommentaryNotificationMatchPeriodControl";
import CommentaryNotificationPanel from "./CommentaryNotificationPanel";

import { createMatchPeriodObjectsFromActions } from "utils/createCommentaryFunctions";

const tabs = [
  {
    tabId: "players",
    label: "Players",
    tabIcon: "playersIcon",
    showNotificationHeader: false,
    showNotificationScoreboard: false,
    showDisplayAction: false,
    subTabs: [],
  },
  {
    tabId: "lastAction",
    label: "Last",
    tabIcon: "communication",
    showNotificationHeader: true,
    showNotificationScoreboard: true,
    showDisplayAction: true,
    subTabs: [],
  },
  {
    tabId: "summaryPanel",
    label: "Summary",
    tabIcon: "summaryIcon",
    showNotificationScoreboard: true,
    showMatchPeriodControls: false,
    subTabs: [],
  },
  {
    tabId: "historyPanel",
    label: "Intro",
    tabIcon: "actionsIcon",
    showNotificationHeader: false,
    showNotificationScoreboard: false,
    subTabs: [],
  },
  {
    tabId: "replayPanel",
    label: "Replay",
    tabIcon: "historyIcon",
    showNotificationHeader: false,
    showNotificationScoreboard: false,
    showMatchPeriodControls: true,
    subTabs: [],
  },
];

const CompactCommentaryMatch = ({
  children,
  actions,
  players,
  teams,
  commentaryData,
  match,
  wkData,
  handleRefreshFromWorldKorfball,
  commentaryStatus,
  toggleSideDrawer,
}) => {
  const lastAction = actions.length ? actions[actions.length - 1] : null;
  const [activeTabId, setActiveTabId] = useState("players");
  const [showNotification, setShowNotification] = useState(false);
  const [currentActionIndex, setCurrentActionIndex] = useState(null);
  const [displayActionIndex, setDisplayActionIndex] = useState(
    lastAction?.wkActionIndex
  );

  const matchPeriodObjects = createMatchPeriodObjectsFromActions({
    actions,
    lastAction,
    match: wkData.match,
  });
  const [displayMatchPeriod, setDisplayMatchPeriod] = useState(null);
  const activeTabs = [...tabs].map((t) => {
    t.selected = false;
    return t;
  });
  const activeTab = activeTabs.find((t) => t.tabId === activeTabId);
  if (activeTab) {
    activeTab.selected = true;
  }

  const displayAction = displayActionIndex
    ? actions.find((a) => a.wkActionIndex === displayActionIndex)
    : lastAction;

  const handleSetDisplayActionIndex = (newDisplayActionIndex) => {
    setShowNotification(true);
    setDisplayActionIndex(newDisplayActionIndex);
  };

  const handleClearNotification = () => {
    setShowNotification(false);
  };

  const displayPeriodObject = displayMatchPeriod
    ? matchPeriodObjects.find((p) => p.matchPeriodId === displayMatchPeriod)
    : matchPeriodObjects.length
    ? matchPeriodObjects[matchPeriodObjects.length - 1]
    : null;

  const handleSetActiveTabId = (newActiveTabId) => {
    setDisplayMatchPeriod(null);
    setDisplayActionIndex(lastAction?.wkActionIndex);
    setActiveTabId(newActiveTabId);
  };

  useEffect(() => {
    if (!currentActionIndex) {
      if (lastAction) {
        setCurrentActionIndex(lastAction.wkActionIndex);
        setShowNotification(true);
      }
    } else {
      if (lastAction) {
        if (lastAction.wkActionIndex !== currentActionIndex) {
          setCurrentActionIndex(null);
          setShowNotification(false);
        }
      }
    }
  }, [actions, actions.length, currentActionIndex, lastAction]);

  const showTabs = true;

  const showInnerContainer = activeTabId !== "players";

  return (
    <Container>
      {showTabs && (
        <TabsWrapper>
          <CompactCommentaryMenu
            setActiveTabId={handleSetActiveTabId}
            tabs={activeTabs}
            handleRefreshFromWorldKorfball={handleRefreshFromWorldKorfball}
            toggleSideDrawer={toggleSideDrawer}
            commentaryStatus={commentaryStatus}
          />
        </TabsWrapper>
      )}

      {!showInnerContainer && children}

      <InnerContainerWrapper>
        {showInnerContainer && (
          <InnerContainer>
            <CustomScrollContainer noScroll={false}>
              {activeTab.showNotificationHeader && (
                <CommentaryNotificationNavigation
                  handleSetDisplayActionIndex={handleSetDisplayActionIndex}
                  displayActionIndex={displayActionIndex}
                  lastAction={lastAction}
                />
              )}
              {activeTab.showMatchPeriodControls && (
                <CommentaryNotificationMatchPeriodControl
                  actions={actions}
                  players={players}
                  teams={teams}
                  commentaryData={commentaryData}
                  match={match}
                  matchPeriodObjects={matchPeriodObjects}
                  displayPeriodObject={displayPeriodObject}
                  setDisplayMatchPeriod={setDisplayMatchPeriod}
                />
              )}
              {matchPeriodObjects.length > 0 &&
                activeTab.showNotificationScoreboard && (
                  <CommentaryNotificationScoreboard
                    actions={actions}
                    teams={teams}
                    commentaryData={commentaryData}
                    displayPeriodObject={displayPeriodObject}
                    matchPeriodObjects={matchPeriodObjects}
                    showPeriodResults={activeTab.showPeriodResults}
                    action={
                      activeTab.showDisplayAction ? displayAction : lastAction
                    }
                  />
                )}

              {activeTabId === "replayPanel" && (
                <CommentaryNotificationGoals
                  actions={actions}
                  players={players}
                  teams={teams}
                  commentaryData={commentaryData}
                  match={match}
                  displayMatchPeriod={displayMatchPeriod}
                  matchPeriodObjects={matchPeriodObjects}
                />
              )}
              {activeTabId === "lastAction" && (
                <CommentaryActionFactoidsList
                  actions={actions}
                  players={players}
                  teams={teams}
                  commentaryData={commentaryData}
                  match={match}
                  displayAction={displayAction}
                />
              )}
              {activeTabId === "historyPanel" && (
                <CommentaryNotificationHistoryPanel
                  wkData={wkData}
                  match={match}
                  players={players}
                  teams={teams}
                  commentaryData={commentaryData}
                />
              )}
              {activeTabId === "summaryPanel" && (
                <CommentaryNotificationSummaryPanel
                  wkData={wkData}
                  match={match}
                  players={players}
                  teams={teams}
                  actions={actions}
                  commentaryData={commentaryData}
                  lastAction={lastAction}
                  matchPeriods={matchPeriodObjects}
                />
              )}
            </CustomScrollContainer>
          </InnerContainer>
        )}
      </InnerContainerWrapper>
      {showNotification && (
        <CommentaryNotificationPanel
          actions={actions}
          players={players}
          teams={teams}
          commentaryData={commentaryData}
          match={match}
          showInline={true}
          initialShowAnimation={true}
          initialShowMainNotification={true}
          forceShowNotificationPanel={false}
          allowHoverToSwitch={false}
          showNotificationColours={true}
          wkData={wkData}
          action={actions.find((a) => a.wkActionIndex === displayActionIndex)}
          handleClearNotification={handleClearNotification}
        />
      )}
    </Container>
  );
};

export default CompactCommentaryMatch;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  background-color: ${(props) => props.backgroundColour};
  color: ${(props) => props.textColour};
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  width: 100%;
  flex-grow: 1;
  position: relative;
`;

const TabsWrapper = styled.div`
  display: flex;
  width: 100%;
  background-color: ${(props) => props.theme.colours.black};
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
`;

const InnerContainerWrapper = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
`;

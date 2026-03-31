import React from "react";
import styled from "styled-components";

import CommentaryFactoidsList from "./CommentaryFactoidsList";
import CommentaryNotificationSummaryMatchPeriods from "./CommentaryNotificationSummaryMatchPeriods";
import MatchLeadingScore from "charts/MatchLeadingScore";
import CommentaryPlayersList from "./CommentaryPlayersList";

import { getSummaryFactoids } from "../../utils/createCommentarySummaryFunctions";

const CommentaryNotificationSummaryPanel = ({
  wkData,
  match,
  players,
  teams,
  commentaryData,
  actions,
  lastAction,
  matchPeriods,
}) => {
  const action = lastAction;
  const factoids = getSummaryFactoids({
    action,
    actions: actions.filter((a) => a.wkActionIndex <= lastAction.wkActionIndex),
    players,
    teams,
    match,
  });

  return (
    <Container>
      <CommentaryNotificationSummaryMatchPeriods
        teams={teams}
        actions={actions}
        match={match}
        matchPeriods={matchPeriods}
      />
      <CommentaryFactoidsList
        factoids={factoids}
        commentaryData={commentaryData}
        teams={teams}
        wkData={wkData}
      />
      <MatchLeadingScore
        teams={teams}
        actions={actions}
        lastAction={action}
        match={match}
        commentaryData={commentaryData}
        matchPeriods={matchPeriods}
      />
      <CommentaryPlayersList
        commentaryData={commentaryData}
        match={match}
        teams={teams}
        players={players}
        actions={actions}
        wkData={wkData}
        commentaryActionsFilter={{}}
        showFilter={false}
        dispatchCommentaryActionsFilter={() => {}}
        handleShowPlayer={() => {}}
      />
    </Container>
  );
};

export default CommentaryNotificationSummaryPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  flex-grow: 1;
  padding-bottom: 10px;
`;

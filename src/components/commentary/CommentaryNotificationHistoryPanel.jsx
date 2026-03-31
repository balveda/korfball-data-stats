import React from "react";
import styled from "styled-components";

import CommentaryFactoidsList from "./CommentaryFactoidsList";

import { getIntroductionFactoids } from "../../utils/createCommentarySummaryFunctions";

const CommentaryNotificationHistoryPanel = ({
  wkData,
  match,
  players,
  teams,
  commentaryData,
}) => {
  const factoids = getIntroductionFactoids({
    wkData,
    match,
    players,
    teams,
  });

  return (
    <Container>
      <CommentaryFactoidsList
        factoids={factoids}
        commentaryData={commentaryData}
        teams={teams}
        wkData={wkData}
      />
    </Container>
  );
};

export default CommentaryNotificationHistoryPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  flex-grow: 1;
`;

import React from "react";
import styled from "styled-components";

import CommentaryNotificationElement from "./CommentaryNotificationElement";
import CommentaryFactoidsList from "./CommentaryFactoidsList";

import { getFactoids } from "utils/createCommentaryFunctions";

const CommentaryActionFactoidsList = ({
  actions,
  players,
  teams,
  commentaryData,
  match,
  displayAction,
}) => {
  const factoids = getFactoids({
    actions,
    action: displayAction,
    players,
    teams,
    match,
  });

  const showNotificationElement = displayAction.type !== "score";

  return (
    <Container>
      {showNotificationElement && (
        <CommentaryNotificationElement
          actions={actions.filter(
            (a) => a.wkActionIndex <= displayAction.wkActionIndex
          )}
          players={players}
          teams={teams}
          commentaryData={commentaryData}
          match={match}
          factoids={factoids.filter((f) => f.showInline)}
          action={displayAction}
        />
      )}
      <CommentaryFactoidsList
        commentaryData={commentaryData}
        factoids={factoids}
        teams={teams}
      />
    </Container>
  );
};

export default CommentaryActionFactoidsList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  position: relative;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  width: 100%;
  z-index: 300;
  flex-grow: 1;
`;

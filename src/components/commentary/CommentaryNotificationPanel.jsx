import React, { useEffect, useState, useMemo, useRef } from "react";
import styled from "styled-components";

import CommentaryNotificationMainInline from "./CommentaryNotificationMainInline";

import { getFactoids } from "utils/createCommentaryFunctions";

import { COMMENTARY_NOTIFICATION_TIME } from "../../data/commentaryConstants";

const CommentaryNotificationPanel = ({
  actions,
  players,
  teams,
  commentaryData,
  match,
  initialShowAnimation,
  showNotificationColours,
  action,
  handleClearNotification,
}) => {
  const [currentActionIndex, setCurrentActionIndex] = useState(null);
  const [showAnimation] = useState(initialShowAnimation);
  const [animationTime] = useState(4);
  const timer = useRef();

  useEffect(() => {
    if (!currentActionIndex) {
      timer.current = setTimeout(() => {
        handleClearNotification();
      }, COMMENTARY_NOTIFICATION_TIME);
    }
  }, [currentActionIndex, handleClearNotification]);

  const factoids = useMemo(() => {
    return getFactoids({
      actions,
      action,
      players,
      teams,
      match,
    });
  }, [actions, action, match, players, teams]);

  useEffect(() => {
    if (!currentActionIndex) {
      if (action) {
        setCurrentActionIndex(action.wkActionIndex);
      }
    } else {
      if (action) {
        if (action.wkActionIndex !== currentActionIndex) {
          setCurrentActionIndex(null);
        }
      }
    }
  }, [currentActionIndex, factoids, action]);

  const renderMainNotification = Number.isInteger(currentActionIndex);

  if (!renderMainNotification) return null;

  return (
    <Container>
      <CommentaryNotificationMainInline
        actions={actions}
        players={players}
        teams={teams}
        commentaryData={commentaryData}
        match={match}
        factoids={factoids.filter((f) => f.showInline)}
        showAnimation={showAnimation}
        animationTime={animationTime}
        showNotificationColours={showNotificationColours}
        action={action}
      />
    </Container>
  );
};

export default CommentaryNotificationPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  position: absolute;
  left: 1px;
  right: 1px;
  bottom: 1px;
  top: 50%;
`;

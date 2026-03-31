import React, { useEffect, useState } from "react";
import styled from "styled-components";

import CommentaryNotificationPanel from "./CommentaryNotificationPanel";

const CompactCommentaryMatch = ({
  children,
  actions,
  players,
  teams,
  commentaryData,
  match,
  wkData,
}) => {
  const lastAction = actions.length ? actions[actions.length - 1] : null;
  const [showNotification, setShowNotification] = useState(false);
  const handleClearNotification = () => {
    setShowNotification(false);
  };

  const [currentActionIndex, setCurrentActionIndex] = useState(null);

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

  return (
    <Container>
      {children}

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
          action={lastAction}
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

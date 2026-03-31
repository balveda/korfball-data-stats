import React from "react";
import styled, { css, keyframes } from "styled-components";

import CommentaryNotificationElement from "./CommentaryNotificationElement";

const CommentaryNotificationMainInline = ({
  actions,
  players,
  teams,
  commentaryData,
  match,
  showNotificationColours,
  showAnimation,
  animationTime,
  action,
  factoids,
}) => {
  const { notificationTextColour, notificationBackgroundColour } =
    commentaryData;

  return (
    <Container
      textColour={showNotificationColours ? notificationTextColour : null}
      backgroundColour={
        showNotificationColours ? notificationBackgroundColour : null
      }
    >
      <Wrapper
        showAnimation={showAnimation}
        animationTime={animationTime}
        textColour={showNotificationColours ? notificationTextColour : null}
        backgroundColour={
          showNotificationColours ? notificationBackgroundColour : null
        }
      >
        <CommentaryNotificationElement
          actions={actions}
          players={players}
          teams={teams}
          commentaryData={commentaryData}
          match={match}
          factoids={factoids.filter((f) => f.showInline)}
          action={action}
        />
      </Wrapper>
    </Container>
  );
};

export default CommentaryNotificationMainInline;

const openAndClose = keyframes`
  0% {  opacity: 0; height: auto; }
  10% { opacity: 1; height: auto; }
  80% { opacity: 1; height: auto; }
  90% {  opacity: 0; height: auto; }
  100% { opacity: 0; height: 0; }
`;

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  width: 100%;
  z-index: 30000;
  background-color: ${(props) => props.backgroundColour};
  color: ${(props) => props.textColour};
  opacity: ${(props) => (props.showAnimation ? 0 : 1)};
  height: ${(props) => (props.showAnimation ? 0 : "auto")};
  animation: ${(props) =>
    props.showAnimation
      ? css`
          ${openAndClose} ${props.animationTime}s ease-out
        `
      : null};

  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin-top: auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  width: 100%;
  z-index: 30000;
  background-color: ${(props) => props.backgroundColour};
  color: ${(props) => props.textColour};
  position: relative;
`;

import React from "react";
import styled from "styled-components";

// import CustomIcon from "../common/CustomIcon";
function formatTime(timestamp) {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const seconds = date.getSeconds().toString().padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

const AdminMessagesPanel = ({ messages }) => {
  return (
    <Container>
      {messages.length === 0 && <MessageRow>No messages</MessageRow>}
      {messages.length > 0 && (
        <MessagesWrapper>
          <MessageHeader>Messages</MessageHeader>
          {messages
            .sort((a, b) => (b.time > a.time ? 1 : -1))
            .map((message, index) => {
              return (
                <MessageWrapper key={index} accent={index % 2 === 0}>
                  <MessageRow>
                    <MessageText>{message.text}</MessageText>
                    <MessageTime>{formatTime(message.time)}</MessageTime>
                  </MessageRow>
                </MessageWrapper>
              );
            })}
        </MessagesWrapper>
      )}
    </Container>
  );
};

export default AdminMessagesPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 10px;
  background-color: ${(props) => props.theme.colours.buttonBackground};
`;

const MessagesWrapper = styled.div`
  display: flex;
  flex-direction: column;
`;

const MessageWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
`;

const MessageHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 5px;
  padding: 5px;
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
`;

const MessageRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 0;
  padding: 2px 10px 2px 5px;
`;

const MessageText = styled.div`
  display: flex;
  padding: 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  opacity: 0.8;
`;

// const MetaButton = styled.div`
//   display: flex;
//   flex-direction: row;
//   align-items: center;
//   text-decoration: none;
//   &:hover {
//     border: 1px solid ${(props) => props.theme.colours.buttonBorderActive};
//     opacity: ${(props) => (props.active ? 1 : 0.8)};
//   }
//   &:active {
//     opacity: 1;
//     transform: translateY(2px);
//   }
//   cursor: pointer;
//   border-radius: 4px;
//   margin: 5px;
//   padding: 0 3px;
//   opacity: ${(props) => (props.active ? 1 : 0.7)};
//   background-color: ${(props) =>
//     props.theme.commentary.colours.buttonBackground};
//   border: ${(props) =>
//     props.active
//       ? `1px solid ${props.theme.commentary.colours.buttonBorderActive}`
//       : `1px solid ${props.theme.commentary.colours.buttonBorderInactive}`};
//   user-select: none;
// `;

// const ButtonText = styled.div`
//   display: flex;
//   flex-direction: row;
//   margin: 2px;
//   text-decoration: none;
//   width: ${(props) => (props.width ? props.width : null)};
// `;

const MessageTime = styled.div`
  display: flex;
  width: 30px;
  justify-content: right;
  padding-right: 5px;
  margin-left: auto;
`;

import React from "react";
import styled from "styled-components";

import { formatDate } from "../utils/formatText";

const AdminMessages = ({ contactMessages }) => {
  return (
    <Container>
      <SectionHeader>Messages</SectionHeader>
      {contactMessages && contactMessages.length > 0 ? (
        contactMessages.map((contactMessage) => {
          const { name, email, message, dateSent, subject } = contactMessage;
          const dateNow = new Date();
          const dateSentObject = new Date(dateSent);
          const timeDiff = dateNow.getTime() - dateSentObject.getTime();
          const daysSince = Math.floor(timeDiff / (1000 * 3600 * 24));
          return (
            <Wrapper key={contactMessage.dateSent}>
              <Row stripe>
                <Label>From:</Label>
                <Detail>{name}</Detail>
              </Row>
              <Row>
                <Label>Email:</Label>
                <Detail>{email}</Detail>
              </Row>
              <Row>
                <Label>Subject:</Label>
                <Detail>{subject}</Detail>
              </Row>
              <Row>
                <Label>Date:</Label>
                <Detail>{`${formatDate(dateSent)} (${daysSince} day${
                  daysSince === 1 ? "" : "s"
                } ago)`}</Detail>
              </Row>
              <Row>
                <Label>Message:</Label>
              </Row>
              <Row>
                <Detail>{message}</Detail>
              </Row>
            </Wrapper>
          );
        })
      ) : (
        <Wrapper>
          <Row>No messages</Row>
        </Wrapper>
      )}
    </Container>
  );
};

export default AdminMessages;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  margin-bottom: 10px;
`;

const Label = styled.div`
  display: flex;
  width: 150px;
`;
const Detail = styled.div`
  display: flex;
`;

const SectionHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  color: white;
  background-color: ${(props) => props.theme.colours.navbarBackground};
  padding: 5px;
  font-size: 14px;
  justify-content: space-between;
`;

const Row = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  align-items: center;
`;

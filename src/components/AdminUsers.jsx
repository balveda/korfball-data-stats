import React from "react";
import styled from "styled-components";

import { formatDate } from "../utils/formatText";

const AdminUsers = ({ dbUsers }) => {
  return (
    <Container>
      <SectionHeader>
        <SectionTitle>Users</SectionTitle>
      </SectionHeader>
      {dbUsers &&
        dbUsers.length &&
        dbUsers.map((dbUser, index) => {
          const {
            dateOfFirstLogin,
            dateOfLastLogin,
            email,
            role,
            numberOfCompleteMatches,
            numberOfIncompleteMatches,
          } = dbUser;
          const dateNow = new Date();
          const dateOfLastLoginObject = new Date(dateOfLastLogin);
          const timeDiff = dateNow.getTime() - dateOfLastLoginObject.getTime();
          const daysSince = Math.floor(timeDiff / (1000 * 3600 * 24));
          return (
            <Wrapper key={`${dbUser.accountId}-${index}`}>
              <Row stripe>
                <Label>Email:</Label>
                <Detail>{email}</Detail>
              </Row>
              <Row>
                <Label>Role:</Label>
                <Detail>{role}</Detail>
              </Row>
              <Row>
                <Label>First log in:</Label>
                <Detail>{formatDate(dateOfFirstLogin)}</Detail>
              </Row>
              <Row>
                <Label>Last log in:</Label>
                <Detail>{`${formatDate(dateOfLastLogin)} (${daysSince} day${
                  daysSince === 1 ? "" : "s"
                } ago)`}</Detail>
              </Row>
              <Row>
                <Label>Complete matches:</Label>
                <Detail>{numberOfCompleteMatches}</Detail>
              </Row>
              <Row>
                <Label>Incomplete matches</Label>
                <Detail>{numberOfIncompleteMatches}</Detail>
              </Row>
            </Wrapper>
          );
        })}
    </Container>
  );
};

export default AdminUsers;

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

const SectionTitle = styled.div`
  display: flex;
  align-items: center;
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

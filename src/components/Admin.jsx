import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useAuth0 } from "@auth0/auth0-react";

import { useAsync } from "../hooks/useAsync";
import { client } from "../api/api-client";

import { useUiState } from "../context/UiContext";

import AdminMessages from "./AdminMessages";
import AdminUsers from "./AdminUsers";
import AdminCompetitions from "./AdminCompetitions";

async function fetchData({
  getAccessTokenSilently,
  run,
  setContactMessages,
  setDbUsers,
}) {
  const token = await getAccessTokenSilently();
  run(client("/api/dashboard/admin", {}, token)).then((data) => {
    setContactMessages(data.contactMessages);
    setDbUsers(data.dbUsers);
  });
}

const Admin = () => {
  const uiState = useUiState();
  const { getAccessTokenSilently } = useAuth0();
  const { run } = useAsync();
  const [contactMessages, setContactMessages] = useState();
  const [dbUsers, setDbUsers] = useState();

  useEffect(() => {
    fetchData({
      getAccessTokenSilently,
      run,
      setContactMessages,
      setDbUsers,
    });
  }, [getAccessTokenSilently, run]);

  const tabs = uiState.dashboardTabs;
  const selectedTopLevelTab = tabs.find((t) => t.selected);
  const selectedSecondLevelTab = selectedTopLevelTab.subTabs.find(
    (t) => t.selected
  );

  const showElement = (elementName) => {
    switch (elementName) {
      case "users":
        return (
          selectedTopLevelTab.tabId === "admin" &&
          selectedSecondLevelTab.subTabId === "users" &&
          dbUsers
        );

      case "messages":
        return (
          selectedTopLevelTab.tabId === "admin" &&
          selectedSecondLevelTab.subTabId === "messages" &&
          dbUsers
        );
      case "manageCompetitions":
        return (
          selectedTopLevelTab.tabId === "admin" &&
          selectedSecondLevelTab.subTabId === "manageCompetitions" &&
          dbUsers
        );
      default:
        return false;
    }
  };

  return (
    <Container>
      {showElement("messages") && (
        <AdminMessages contactMessages={contactMessages} />
      )}
      {showElement("users") && <AdminUsers dbUsers={dbUsers} />}
      {showElement("manageCompetitions") && <AdminCompetitions />}
    </Container>
  );
};

export default Admin;

const Container = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  justify-content: center;
  line-height: 1.4;
`;

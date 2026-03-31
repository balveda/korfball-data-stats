import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { nanoid } from "nanoid";
import { useAuth0 } from "@auth0/auth0-react";
import { useNavigate } from "react-router-dom";

import { useUser } from "../../context/UserContext";
import { createCommentaryMatchFromPasteData } from "../../api/apiFunctions";
import CommentaryPasteData from "./CommentaryPasteData";

const handleSaveData = async ({
  getAccessTokenSilently,
  isAuthenticated,
  importedMatch,
  importedPlayers,
  importedTeams,
  navigate,
}) => {
  const token = await getAccessTokenSilently();
  createCommentaryMatchFromPasteData({
    isAuthenticated,
    token,
    importedMatch,
    importedPlayers,
    importedTeams,
    navigate,
  });
};

const handleSaveDataPublic = async ({
  importedMatch,
  importedPlayers,
  importedTeams,
  navigate,
}) => {
  createCommentaryMatchFromPasteData({
    isAuthenticated: false,
    importedMatch,
    importedPlayers,
    importedTeams,
    navigate,
  });
};

const CreateCommentaryMatchFromPasteData = () => {
  const navigate = useNavigate();
  const { getAccessTokenSilently } = useAuth0();
  const { isAuthenticated } = useUser();
  const [importedMatch, setImportedMatch] = useState({
    matchId: nanoid(),
  });
  const [importedTeams, setImportedTeams] = useState([]);
  const [importedPlayers, setImportedPlayers] = useState([]);

  useEffect(() => {
    if (importedMatch && importedPlayers.length && importedTeams.length === 2) {
      if (isAuthenticated) {
        handleSaveData({
          getAccessTokenSilently,
          isAuthenticated,
          importedMatch,
          importedPlayers,
          importedTeams,
          navigate,
        });
      } else {
        handleSaveDataPublic({
          importedMatch,
          importedPlayers,
          importedTeams,
          navigate,
        });
      }
    }
  }, [
    getAccessTokenSilently,
    importedMatch,
    importedPlayers,
    importedTeams,
    isAuthenticated,
    navigate,
  ]);

  return (
    <Container>
      {importedTeams.length === 0 && (
        <CommentaryPasteData
          teams={importedTeams}
          players={importedPlayers}
          setTeams={setImportedTeams}
          setPlayers={setImportedPlayers}
          match={importedMatch}
          setMatch={setImportedMatch}
        />
      )}
    </Container>
  );
};

export default CreateCommentaryMatchFromPasteData;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

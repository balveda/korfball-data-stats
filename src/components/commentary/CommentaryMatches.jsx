import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { useNavigate } from "react-router-dom";
import { client } from "../../api/api-client";

import { useAsync } from "../../hooks/useAsync";
import {
  deleteCommentaryMatch,
  cloneCommentaryMatch,
} from "../../api/apiFunctions";

import { useAuth0 } from "@auth0/auth0-react";
import { useUser } from "../../context/UserContext";

import { CreateNewFolder } from "@styled-icons/material/CreateNewFolder";
import { Pageview } from "@styled-icons/material/Pageview";
import { Delete } from "@styled-icons/material/Delete";

import { useCommentaryLocalData } from "../../hooks/commentary/useCommentaryLocalData";
import SpriteIcon from "../common/SpriteIcon";

import { getCreatedAtText } from "./../../utils/formatText";

import { COMMENTARY_DATA_LOCAL_KEY } from "../../data/commentaryConstants";
import ConfirmationDialog from "../common/ConfirmationDialog";
import { DELETE_COMMENTARY_MATCH } from "../../hooks/commentary/commentaryDataTypes";

async function fetchData({
  getAccessTokenSilently,
  run,
  setTeams,
  setMatches,
}) {
  const token = await getAccessTokenSilently();
  run(client("/api/commentary/getCommentaryMatches/", {}, token)).then(
    (data) => {
      setTeams(data.teams);
      setMatches(data.matches);
    }
  );
}

async function fetchPublicDataFromLocalMatches({
  run,
  setTeams,
  setMatches,
  localMatchIds,
}) {
  run(
    client("/api/commentary/getCommentaryMatchesPublic/", {
      method: "POST",
      body: JSON.stringify({ localMatchIds }),
    })
  ).then((data) => {
    setTeams(data.teams);
    setMatches(data.matches);
  });
}

const CommentaryMatches = () => {
  const { isAuthenticated } = useUser();
  const navigate = useNavigate();
  const { run } = useAsync();
  const { getAccessTokenSilently } = useAuth0();
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState(null);
  const [deleteMatchId, setDeleteMatchId] = useState();
  const [commentaryData, dispatchCommentaryData] = useCommentaryLocalData({
    localKey: COMMENTARY_DATA_LOCAL_KEY,
  });

  useEffect(() => {
    if (isAuthenticated) {
      fetchData({
        getAccessTokenSilently,
        run,
        setMatches,
        setTeams,
      });
    } else {
      fetchPublicDataFromLocalMatches({
        run,
        setTeams,
        setMatches,
        localMatchIds: commentaryData.manualMatches.map((m) => m.matchId),
      });
    }
  }, [
    commentaryData.manualMatches,
    getAccessTokenSilently,
    isAuthenticated,
    run,
  ]);

  const viewCommentaryMatch = async (matchId) => {
    navigate(`/manual-commentary-match/${matchId}`);
  };

  const handleDeleteMatch = (match) => {
    setDeleteMatchId(match.matchId);
    setDeleteConfirmationText(
      `Delete match ${match.homeTeam} vs ${match.awayTeam}?`
    );
  };

  const handleConfirmDelete = (confirm) => {
    if (confirm) {
      deleteCommentaryMatch({
        matchId: deleteMatchId,
        getAccessTokenSilently,
        setMatches,
      });
      dispatchCommentaryData({
        type: DELETE_COMMENTARY_MATCH,
        payload: {
          deleteMatchId,
        },
      });
      setDeleteMatchId(null);
      setDeleteConfirmationText(null);
    }
  };

  return (
    <Container>
      {matches.length === 0 && (
        <NoSavedMatchesDiv>No saved matches</NoSavedMatchesDiv>
      )}
      {matches.length > 0 && (
        <MatchesList>
          {matches.map((match, index) => {
            const createdAtText = getCreatedAtText(match.createdAt);
            const homeTeam = teams.find((t) => t.teamId === match.homeTeamId);
            const awayTeam = teams.find((t) => t.teamId === match.awayTeamId);
            return (
              <MatchRow key={match.matchId} stripe={index % 2 === 0}>
                <DateTimeDiv>{createdAtText}</DateTimeDiv>
                <TeamsSection>
                  {homeTeam && (
                    <TeamToken
                      team={homeTeam}
                      height={25}
                      isLeftSideTeam={true}
                    />
                  )}
                  {awayTeam && (
                    <TeamToken
                      team={awayTeam}
                      height={25}
                      isLeftSideTeam={false}
                    />
                  )}
                </TeamsSection>
                <ButtonsSection>
                  <MetaButton
                    clickable={true}
                    alignRight={true}
                    onClick={() => {
                      cloneCommentaryMatch({
                        matchId: match.matchId,
                        getAccessTokenSilently,
                        navigate,
                      });
                    }}
                  >
                    <Text>Clone</Text>
                    <IconWrapper size={25} clickable>
                      <CreateNewMatchIcon />
                    </IconWrapper>
                  </MetaButton>
                  <MetaButton
                    clickable={true}
                    onClick={() => {
                      viewCommentaryMatch(match.matchId);
                    }}
                  >
                    <Text>View</Text>
                    <IconWrapper size={25}>
                      <ViewMatchIcon />
                    </IconWrapper>
                  </MetaButton>
                  {isAuthenticated && (
                    <MetaButton
                      clickable={true}
                      onClick={() => {
                        handleDeleteMatch(match);
                      }}
                    >
                      <Text>Delete</Text>
                      <IconWrapper size={25}>
                        <DeleteMatchIcon />
                      </IconWrapper>
                    </MetaButton>
                  )}
                </ButtonsSection>
              </MatchRow>
            );
          })}
        </MatchesList>
      )}
      {deleteConfirmationText && deleteMatchId && (
        <ConfirmationDialog
          confirmationFunction={handleConfirmDelete}
          confirmationQuestion={deleteConfirmationText}
        />
      )}
    </Container>
  );
};

export default CommentaryMatches;

const TeamToken = ({ team, isLeftSideTeam }) => {
  if (!team) return null;
  return (
    <TeamWrapper
      // align={showRightSide ? "left" : "right"}
      isLeftSideTeam={isLeftSideTeam}
    >
      <SpriteIcon item={team} height={22} />
      <TeamName colour={team.colour} textColour={team.textColour}>
        {team.teamName}
      </TeamName>
    </TeamWrapper>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  padding: 0;
  width: 100%;
`;

const TeamsSection = styled.div`
  display: flex;
  width: 100%;
`;

const NoSavedMatchesDiv = styled.div`
  display: flex;
  width: 100%;
  height: 100px;
  align-items: center;
  justify-content: center;
`;

const TeamWrapper = styled.div`
  display: flex;
  align-items: center;
  margin-left: ${(props) => (props.align === "right" ? "auto" : "10px")};
  margin-right: ${(props) => (props.align === "left" ? "auto" : "10px")};
  flex-direction: ${(props) => (props.isLeftSideTeam ? "row-reverse" : "row")};
  width: 50%;
  @media (${(props) => props.theme.device.laptop}) {
    justify-content: flex-start;
    flex-direction: row;
  }
`;

const TeamName = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  padding: 2px;
  margin: 2px 5px;
  white-space: nowrap;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const MatchesList = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  border-bottom: 1px solid
    ${(props) => props.theme.commentary.colours.modalBorderStripe};
`;

const MatchRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  padding: 0;
  flex-direction: column;
  border-bottom: 1px solid
    ${(props) => props.theme.commentary.colours.modalBorderStripe};

  @media (${(props) => props.theme.device.laptop}) {
    justify-content: space-between;
    flex-direction: row;
  }
`;

const DateTimeDiv = styled.div`
  display: flex;
  width: 120px;
  padding-left: 10px;
  opacity: 0.8;
  padding-bottom: 5px;
  @media (${(props) => props.theme.device.laptop}) {
    padding-bottom: 0;
  }
`;

const ButtonsSection = styled.div`
  display: flex;
  padding-top: 5px;
  @media (${(props) => props.theme.device.laptop}) {
    padding-top: 0;
  }
`;

const CreateNewMatchIcon = styled(CreateNewFolder)`
  height: 26px;
  width: 26px;
`;

const ViewMatchIcon = styled(Pageview)`
  height: 26px;
  width: 26px;
`;

const DeleteMatchIcon = styled(Delete)`
  height: 26px;
  width: 26px;
`;

const IconWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  padding: 3px;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  margin: ${(props) => (props.alignRight ? "5px 5px 5px auto" : "5px")};
  padding: 1px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : "1px solid transparent"};
  user-select: none;
`;

const Text = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

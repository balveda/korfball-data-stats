import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useAuth0 } from '@auth0/auth0-react';
import { Audio } from 'react-loader-spinner';

import { useAsync } from '../hooks/useAsync';
import { client } from '../api/api-client';
import { useNavigate } from 'react-router-dom';

import { useUiState, useDispatchUiState } from '../context/UiContext';

import ConfirmationDialog from '../components/common/ConfirmationDialog';
import CaptureNewMatch from '../components/CaptureNewMatch';
import CaptureCompetitionMatches from '../components/CaptureCompetitionMatches';
import Admin from '../components/Admin';
import CommentaryCreateNewMatch from '../components/commentary/CommentaryCreateNewMatch';
import CommentaryMatches from '../components/commentary/CommentaryMatches';
import CaptureCompletedMatches from 'components/CaptureCompletedMatches';

import Tabs from '../components/common/Tabs';

import { getCreatedAtText } from '../utils/formatText';

import {
  SET_SELECTED_DASHBOARD_TAB_ID,
  SET_SELECTED_DASHBOARD_SUB_TAB_ID,
} from '../context/uiStateTypes';

async function fetchData({
  getAccessTokenSilently,
  run,
  setCapturedTeams,
  setCompleteMatches,
  setIncompleteMatches,
  setDbUser,
  setCompetitions,
}) {
  const token = await getAccessTokenSilently();
  run(client('/api/dashboard/', {}, token)).then((data) => {
    console.log(data);
    if (data.dbUser) {
      setDbUser(data.dbUser);
    }
    setCompetitions(data.competitions);
    setCapturedTeams([...data.capturedTeams, ...data.tagTeams]);
    const completeMatches = data.capturedMatches.filter((m) => m.matchComplete);
    const incompleteMatches = data.capturedMatches.filter(
      (m) => !m.matchComplete,
    );
    setCompleteMatches(completeMatches);
    setIncompleteMatches(incompleteMatches);
  });
}

const Dashboard = () => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const navigate = useNavigate();
  const { user, getAccessTokenSilently } = useAuth0();
  const { run } = useAsync();
  const [dbUser, setDbUser] = useState();

  const [completeMatches, setCompleteMatches] = useState([]);
  const [incompleteMatches, setIncompleteMatches] = useState([]);
  const [competitions, setCompetitions] = useState();
  const [capturedTeams, setCapturedTeams] = useState([]);
  const [matchToDelete, setMatchToDelete] = useState();
  const [showDeleteConfirmationDialog, setShowDeleteConfirmationDialog] =
    useState(false);

  const tabs = uiState.dashboardTabs.filter(
    (t) => !t.adminOnly || dbUser?.role === 'admin',
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchData({
      getAccessTokenSilently,
      run,
      setCapturedTeams,
      setCompleteMatches,
      setIncompleteMatches,
      setDbUser,
      setCompetitions,
    });
  }, [getAccessTokenSilently, run]);

  const createMatchFromWK = async ({ wkMatchId }) => {
    const token = await getAccessTokenSilently();
    run(
      client(
        `/api/captureNewMatch/wk/${wkMatchId}`,
        {
          method: 'POST',
          body: JSON.stringify({ wkMatchId }),
        },
        token,
      ),
    ).then((data) => {
      if (data?.matchId) {
        navigate(`/match-capture/${data.matchId}`);
      }
    });
  };

  const goToMatchCapture = ({ matchId, enhance }) => {
    navigate(
      `/match-capture/${matchId}${enhance ? '/?captureMode=enhance' : ''}`,
    );
  };

  const processCloneMatch = async ({ matchId }) => {
    const token = await getAccessTokenSilently();
    run(
      client(
        `/api/captureNewMatch/cloneMatch/${matchId}`,
        { method: 'POST', body: JSON.stringify({ matchId }) },
        token,
      ),
    ).then((data) => {
      navigate(`/match-capture/${data.clonedMatchId}`);
    });
  };

  const handleDeleteMatch = ({ match }) => {
    setMatchToDelete(match);
    setShowDeleteConfirmationDialog(true);
  };

  const processDeleteMatch = async (confirm) => {
    if (confirm) {
      const token = await getAccessTokenSilently();
      run(
        client(
          `/api/dashboard/deleteMatch/${matchToDelete.matchId}`,
          {
            method: 'POST',
            body: JSON.stringify({
              matchId: matchToDelete.matchId,
            }),
          },
          token,
        ),
      ).then((result) => {
        if (result.deletedMatchId) {
          setIncompleteMatches((state) => [
            ...state.filter((m) => m.matchId !== result.deletedMatchId),
          ]);
        } else {
          console.error(result);
        }
      });
    }
    setMatchToDelete(null);
    setShowDeleteConfirmationDialog(false);
  };

  if (!user || !dbUser) {
    return (
      <Container>
        <CentreWrapper>
          <Audio
            height="100"
            width="100"
            color="#4fa94d"
            ariaLabel="audio-loading"
            wrapperStyle={{}}
            wrapperClass="wrapper-class"
            visible={true}
          />
        </CentreWrapper>
      </Container>
    );
  }

  if (user && dbUser && dbUser.role !== 'admin') {
    return (
      <Container>
        <ContactForUserStatusText>
          <span>
            To gain access to admin functions, please send an email to Tom:
            bigtombrady@gmail.com and I would be happy give you full access to
            some wonderful features.
          </span>
        </ContactForUserStatusText>
      </Container>
    );
  }

  const selectedTopLevelTab = tabs.find((t) => t.selected);
  const selectedSecondLevelTab = selectedTopLevelTab.subTabs.find(
    (t) => t.selected,
  );

  const handleSelectTopLevelTabId = (newTabId) => {
    dispatchUiState({
      type: SET_SELECTED_DASHBOARD_TAB_ID,
      payload: { tabId: newTabId },
    });
  };
  const handleSelectSecondLevelTabId = (newSubTabId) => {
    dispatchUiState({
      type: SET_SELECTED_DASHBOARD_SUB_TAB_ID,
      payload: { tabId: selectedTopLevelTab.tabId, subTabId: newSubTabId },
    });
  };

  const showElement = (elementName) => {
    switch (elementName) {
      case 'completedMatches':
        return (
          selectedTopLevelTab.tabId === 'dataCapture' &&
          selectedSecondLevelTab.subTabId === 'myMatches'
        );
      case 'incompleteMatches':
        return (
          selectedTopLevelTab.tabId === 'dataCapture' &&
          selectedSecondLevelTab.subTabId === 'incompleteMatches'
        );
      case 'captureNewMatch':
        return (
          selectedTopLevelTab.tabId === 'dataCapture' &&
          selectedSecondLevelTab.subTabId === 'captureNewMatch'
        );
      case 'commentaryMatches':
        return (
          selectedTopLevelTab.tabId === 'commentary' &&
          selectedSecondLevelTab.subTabId === 'myMatches'
        );
      case 'createNewCommentaryMatch':
        return (
          selectedTopLevelTab.tabId === 'commentary' &&
          selectedSecondLevelTab.subTabId === 'createNewCommentaryMatch'
        );
      case 'admin':
        return (
          selectedTopLevelTab.tabId === 'admin' && dbUser?.role === 'admin'
        );
      default:
        return false;
    }
  };

  return (
    <Container>
      <Tabs
        tabs={tabs}
        setCurrentTabId={handleSelectTopLevelTabId}
        tabLevel={1}
      />
      <Tabs
        tabs={tabs}
        setCurrentTabId={handleSelectSecondLevelTabId}
        tabLevel={2}
      />
      {showElement('captureNewMatch') && (
        <SectionWrapper>
          <Header>{selectedTopLevelTab.label}</Header>
          <CaptureNewMatch createMatchFromWK={createMatchFromWK} />
        </SectionWrapper>
      )}
      {showElement('completedMatches') && (
        <SectionWrapper>
          <CaptureCompletedMatches
            matches={completeMatches}
            teams={capturedTeams}
            competitions={competitions}
            createMatchFromWK={createMatchFromWK}
            goToMatchCapture={goToMatchCapture}
            processCloneMatch={processCloneMatch}
            handleDeleteMatch={handleDeleteMatch}
          />
        </SectionWrapper>
      )}
      {showElement('incompleteMatches') && (
        <SectionWrapper>
          <Header>{selectedSecondLevelTab.label}</Header>
          {user &&
            incompleteMatches.length > 0 &&
            incompleteMatches.map((match) => {
              return (
                <IncompleteMatchesWrapper key={match.matchId}>
                  <Row>{`Created - ${getCreatedAtText(
                    match.matchCreated,
                  )}`}</Row>
                  <CaptureCompetitionMatches
                    matches={[match]}
                    teams={capturedTeams}
                    competitions={competitions.filter(
                      (c) => c.competitionId === match.competitionId,
                    )}
                    createMatchFromWK={createMatchFromWK}
                    goToMatchCapture={goToMatchCapture}
                    processCloneMatch={processCloneMatch}
                    handleDeleteMatch={handleDeleteMatch}
                  />
                </IncompleteMatchesWrapper>
              );
            })}
          {user && incompleteMatches.length === 0 && (
            <Row>You do not have any incomplete matches</Row>
          )}
        </SectionWrapper>
      )}
      {showElement('createNewCommentaryMatch') && (
        <SectionWrapper>
          <CommentaryCreateNewMatch user={user} />
        </SectionWrapper>
      )}
      {showElement('commentaryMatches') && (
        <SectionWrapper>
          <CommentaryMatches />
        </SectionWrapper>
      )}
      {showElement('admin') && (
        <SectionWrapper>
          <Admin />
        </SectionWrapper>
      )}
      {showDeleteConfirmationDialog && matchToDelete && (
        <ConfirmationDialog
          confirmationFunction={processDeleteMatch}
          confirmationQuestion={`Are you sure you want to delete 
          ${matchToDelete.matchName} created ${getCreatedAtText(
            matchToDelete.matchCreated,
          )}`}
        />
      )}
    </Container>
  );
};

export default Dashboard;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  height: 100%;
  padding: 60px 5px 5px 5px;
  min-height: calc(100vh - 100px);
  width: calc(100% - 50px);
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
`;

const SectionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 0 auto 20px auto;
  align-items: center;
`;

const CentreWrapper = styled.div`
  display: flex;
  height: 200px;
  width: 200px;
  justify-content: center;
  margin: auto;
`;

const Header = styled.div`
  margin-top: 5px;
  display: flex;
  font-size: 18px;
  width: 100%;
  justify-content: center;
  margin: 10px 0;
  text-transform: uppercase;
`;

const Row = styled.div`
  display: flex;
  padding: 10px;
  align-items: center;
  justify-content: center;
`;

const ContactForUserStatusText = styled.div`
  display: flex;
  width: 400px;
  color: white;
  margin: auto;
  justify-content: center;
  text-align: center;
`;

const IncompleteMatchesWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  justify-content: center;
`;

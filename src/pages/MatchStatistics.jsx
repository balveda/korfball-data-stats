import React, { useState, useEffect, useCallback, useRef } from 'react';
import styled from 'styled-components';
import { useNavigate, useParams } from 'react-router-dom';

import { useUiState } from '../context/UiContext';
import { useAsync } from 'hooks/useAsync';

import { Audio } from 'react-loader-spinner';

import { KeyboardArrowUp as LessIcon } from '@styled-icons/material/KeyboardArrowUp';
import { KeyboardArrowDown as MoreIcon } from '@styled-icons/material/KeyboardArrowDown';

import useFetch from '../hooks/useFetch';
import SEO from '../components/common/HelmetSEO';
import PlayersPanel from '../components/PlayersPanel';
import MatchStatisticsSummaryPanel from '../components/MatchStatisticsSummaryPanel';
import MatchCharts from '../components/MatchCharts';
import MatchStatisticsScoreboard from '../components/MatchStatisticsScoreboard';

import IconWrapper from 'components/common/IconWrapper';

import MatchStatisticsDivisionsPanel from '../components/MatchStatisticsDivisionsPanel';
import MatchPeriodsFilter from 'components/common/MatchPeriodsFilter';

import { createOrdinal } from '../utils/formatText';

import { getDivisionsStats } from '../utils/updateStatsFunctions';
import { getUpdatedTeams } from '../utils/teamsFunctions';
import { getUpdatedPlayers } from '../utils/playersFunctions';
import { getLiveMatchData } from '../api/apiFunctions';
import { getMatchFromWorldKorfballApi } from '../api/wkApiFunctions';

const initialSections = [
  { sectionId: 'summary', sectionTitle: 'Match summary', showSection: true },
  {
    sectionId: 'players',
    sectionTitle: 'Players',
    showSection: true,
  },
  { sectionId: 'divisions', sectionTitle: 'Divisions', showSection: true },
  {
    sectionId: 'matchCharts',
    sectionTitle: 'Match charts',
    showSection: false,
  },
];

const MATCH_AUTO_UPDATE_INTERVAL = 2000;

const addTeamColourAndDataTypeToData = ({ teams, data, dataType }) =>
  data.map((d) => {
    const team = teams.find((t) => t.teamId === d.teamId);
    d.colour = team.shotColour ? team.shotColour : team.colour;
    d.dataType = dataType;
    return d;
  });

const MatchStatistics = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const { run: runGetActionsFromWorldKorfball } = useAsync();
  const { run: runGetLiveMatchData } = useAsync();
  const apiTimer = useRef(null);
  const [divisions, setDivisions] = useState([]);
  const [sections, setSections] = useState(initialSections);

  const uiState = useUiState();
  const [teams, setTeams] = useState();
  const [match, setMatch] = useState();
  const [players, setPlayers] = useState();
  const [allActions, setAllActions] = useState();
  const [matchPeriodObjects, setMatchPeriodObjects] = useState();
  const [lastLiveActionTime, setLastLiveActionTime] = useState();
  const { response, error, isLoading } = useFetch(`/api/match/view/${matchId}`);

  const handleShowHideSection = ({ sectionId, newShow }) => {
    setSections((prevSections) => [
      ...prevSections.map((section) => {
        section.showSection =
          section.sectionId === sectionId ? newShow : section.showSection;
        return section;
      }),
    ]);
  };

  const handleGetLiveMatchData = useCallback(() => {
    runGetLiveMatchData(getLiveMatchData({ matchId: match?.matchId })).then(
      (result) => {
        if (result.error) {
          console.error(result.error);
        } else {
          console.info(result);
        }
      },
    );
  }, [match?.matchId, runGetLiveMatchData]);

  const handleRefreshFromWorldKorfball = useCallback(
    ({ wkMatchId }) => {
      runGetActionsFromWorldKorfball(
        getMatchFromWorldKorfballApi({ matchId: wkMatchId }),
      ).then((result) => {
        if (result.error) {
          console.error(result.error);
        } else {
          if (result.details) {
            const detailsKeysArray = Object.entries(result.details);
            if (detailsKeysArray.length) {
              const lastActionObjectArray =
                detailsKeysArray[detailsKeysArray.length - 1];
              const lastActionArray = lastActionObjectArray[1];
              if (lastActionArray.length) {
                const lastAction = lastActionArray[lastActionArray.length - 1];
                setLastLiveActionTime(lastAction.time * 60 + lastAction.second);
              }
            }
          }
        }
      });
    },
    [runGetActionsFromWorldKorfball],
  );

  useEffect(() => {
    if (response && response.error) {
      navigate('/page-not-found');
      return;
    }
    if (response && !allActions) {
      const { actions, match } = response;
      const teams = addTeamColourAndDataTypeToData({
        teams: response.teams,
        data: response.teams,
        dataType: 'teams',
      });
      setTeams(getUpdatedTeams({ teams, actions }));
      const players = addTeamColourAndDataTypeToData({
        teams,
        data: response.players,
        dataType: 'players',
      });

      const matchPeriods = actions
        .reduce(
          (acc, val) =>
            acc.includes(val.matchPeriod) ? acc : [...acc, val.matchPeriod],
          [],
        )
        .sort((a, b) => (b > a ? -1 : 1));
      const matchPeriodType = match.matchPeriods === 4 ? 'Quarter' : 'Half';
      setMatchPeriodObjects(
        matchPeriods.map((matchPeriod, index) => {
          return {
            matchPeriodId: matchPeriod,
            active: true,
            label:
              index < match.matchPeriods
                ? `${createOrdinal(
                    matchPeriod,
                  )} ${matchPeriodType.toUpperCase()}`
                : `GG${index - match.matchPeriods - 1}`,
            shortLabel:
              index < match.matchPeriods
                ? `${matchPeriodType.charAt(0).toUpperCase()}${matchPeriod}`
                : `GG${index - match.matchPeriods - 1}`,
          };
        }),
      );
      setAllActions(actions);
      setPlayers(
        getUpdatedPlayers({
          players,
          actions,
          allActions: actions,
        }),
      );
      setMatch(match);
      const divisions = getDivisionsStats({ actions, teams });
      setDivisions(
        addTeamColourAndDataTypeToData({
          teams,
          data: divisions,
          dataType: 'divisions',
        }),
      );
      handleRefreshFromWorldKorfball({ wkMatchId: response.match.wkMatchId });
    }
  }, [allActions, handleRefreshFromWorldKorfball, navigate, response]);

  if (match?.matchComplete) {
    console.info({ lastLiveActionTime });
    console.info('match complete', match.matchComplete);
  }

  useEffect(() => {
    apiTimer.current = setInterval(() => {
      console.info('getting new data');
      if (match && !match.matchComplete) {
        handleGetLiveMatchData();
        handleRefreshFromWorldKorfball({ wkMatchId: match.wkMatchId });
      } else {
        if (match?.matchComplete) {
          clearInterval(apiTimer.current);
        }
      }
    }, MATCH_AUTO_UPDATE_INTERVAL);
    return () => clearInterval(apiTimer.current);
  }, [handleGetLiveMatchData, handleRefreshFromWorldKorfball, match]);

  if (!response || isLoading || !match || !teams) {
    return (
      <Container>
        <CentreWrapper
          windowHeight={uiState.windowHeight}
          windowWidth={uiState.windowWidth}
        >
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
  if (error) {
    return <Container>There was an error loading the data</Container>;
  }

  const activeMatchPeriodObjects = matchPeriodObjects.filter((m) => m.active);

  const activeMatchPeriods = activeMatchPeriodObjects.map(
    (m) => m.matchPeriodId,
  );

  const lastPeriodActive =
    matchPeriodObjects[matchPeriodObjects.length - 1].active;

  const actions = allActions.filter(
    (a) =>
      activeMatchPeriods.includes(a.matchPeriod) ||
      (a.matchPeriod > matchPeriodObjects.length && lastPeriodActive),
  );

  const filteredlabel =
    activeMatchPeriods.length === matchPeriodObjects.length
      ? null
      : `Showing${activeMatchPeriodObjects.map(
          (m) => ` ${activeMatchPeriodObjects > 1 ? m.shortLabel : m.label} `,
        )}`;

  return (
    <Container>
      <SEO
        title={match.matchName}
        description={match.matchDescription}
        url={window.document.location}
      />

      <MatchStatisticsScoreboard actions={actions} teams={teams} />
      {matchPeriodObjects.length > 1 && (
        <MatchPeriodsFilter
          matchPeriods={matchPeriodObjects}
          setMatchPeriodObjects={setMatchPeriodObjects}
        />
      )}

      {sections.map((section) => {
        const { sectionId, showSection, sectionTitle } = section;
        return (
          <Section key={sectionId}>
            <SectionHeader>
              <SectionHeaderText>{sectionTitle}</SectionHeaderText>
              <FilteredLabel>{filteredlabel}</FilteredLabel>
              <MoreLessIconWrapper
                size={34}
                onClick={() =>
                  handleShowHideSection({ sectionId, newShow: !showSection })
                }
              >
                {showSection ? <LessIcon /> : <MoreIcon />}
              </MoreLessIconWrapper>
            </SectionHeader>
            <SectionContent>
              {teams && sectionId === 'summary' && showSection && (
                <MatchStatisticsSummaryPanel
                  teams={teams}
                  actions={actions}
                  players={players}
                />
              )}
              {teams && sectionId === 'players' && showSection && (
                <PlayersPanel
                  actions={actions}
                  allActions={allActions}
                  teams={teams}
                  players={players}
                  showHeader={false}
                  noScroll={true}
                  showNumberOfPlayers={players.length}
                  linkPlayers={false}
                />
              )}
              {match && sectionId === 'divisions' && showSection && (
                <DivisionsWrapper>
                  <MatchStatisticsDivisionsPanel
                    teams={teams}
                    players={players}
                    actions={actions}
                    allActions={allActions}
                    divisions={divisions}
                    match={match}
                    showAllDivisions={true}
                    showHeader={false}
                    linkPlayers={false}
                  />
                </DivisionsWrapper>
              )}
              {match && sectionId === 'matchCharts' && showSection && (
                <MatchCharts
                  actions={actions}
                  teams={teams}
                  chartMinWidth={300}
                  match={match}
                  fullWidth={true}
                  players={players}
                  allowPlayFromShot={true}
                  noScroll={true}
                  showHeader={false}
                />
              )}
            </SectionContent>
          </Section>
        );
      })}
    </Container>
  );
};

export default MatchStatistics;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0 auto;
  min-height: calc(100vh - 50px);
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  width: 100%;
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.mainBackground};
  padding: 64px 0 5px 0;
  align-items: center;
  flex-grow: 1;
  @media (${(props) => props.theme.device.laptop}) {
    padding: 70px 0 5px 0;
  }
`;

const Section = styled.div`
  display: flex;
  position: relative;
  flex-direction: column;
  border-radius: 5px;
  padding: 5px;
  margin-bottom: 5px;
  font-size: 20px;
  width: 100%;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity10};
S`;

const SectionHeader = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
  align-items: center;
`;

const SectionHeaderText = styled.div`
  display: flex;
`;

const DivisionsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 5px;
  margin: 5px 0 0 0;
`;

const SectionContent = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: ${(props) => props.windowHeight / 2 - 50}px;
  left: ${(props) => props.windowWidth / 2 - 50}px;
`;

const MoreLessIconWrapper = styled(IconWrapper)`
  position: absolute;
  top: 0;
  right: 4px;
`;

const FilteredLabel = styled.div`
  display: flex;
  margin-left: 10px;
  font-size: 12px;
  text-transform: uppercase;
  opactiy: 0.8;
  align-items: center;
`;

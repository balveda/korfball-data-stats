import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useParams } from 'react-router-dom';
import { Audio } from 'react-loader-spinner';

import useFetch from '../hooks/useFetch';
import { useUiState, useDispatchUiState } from 'context/UiContext';

import { ViewList as ViewListIcon } from '@styled-icons/material/ViewList';
import { Apps as ViewTilesIcon } from '@styled-icons/material/Apps';

import IconWrapper from '../components/common/IconWrapper';
import Tabs from 'components/common/Tabs';

import ListSelector from '../components/common/ListSelector';
import WkMatchesList from '../components/WkMatchesList';
import MatchesListWithImage from '../components/MatchesListWithImage';

import { compareDates } from '../utils/commentaryHelperFunctions';
import { formatDateDDMM } from '../utils/formatText';

import CompetitionHeader from './../components/common/CompetitionHeader';
import MatchesTiles from './../components/MatchesTiles';
import SEO from './../components/common/HelmetSEO';
import CommentaryCompetitionPlayersList from 'components/commentary/CommentaryCompetitionPlayersList';
import { SET_SELECTED_COMPETITION_TAB_ID } from 'context/uiStateTypes';
import CompetitionRankings from 'components/commentary/CompetitionRanking';
import CompetitionPools from 'components/commentary/CompetitionPools';
import KlDivisionsList from 'components/KlDivisionsList';
import KlCompetitionPlayers from 'components/KlCompetitionPlayers';
import UpcomingCompetitionText from 'components/common/UpcomingCompetitionText';
import useCompetitionAdmin from './../hooks/useCompetitionAdmin';

import { SET_COMPETITION_AND_COMPARE } from 'hooks/useCompetitionAdminTypes';

const Competition = () => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const { competitionId: competitionIdString } = useParams();
  const competitionId = parseInt(competitionIdString);
  const hasKlData = [2019, 2023, 2024].includes(competitionId);
  const tabs = hasKlData ? uiState.klCompetitionTabs : uiState.competitionTabs;
  const tabType = hasKlData ? 'klCompetitionTabs' : 'competitionTabs';

  const [competition, setCompetition] = useState();
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState();
  const [filterItems, setFilterItems] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState();
  const [viewType, setViewType] = useState('list');
  const apiUrl = `/api/competitions/competition/${competitionId}`;
  const { response } = useFetch(apiUrl);

  const { dispatchCompetitionAdmin, competitionAdmin } = useCompetitionAdmin();
  // if (messages.length) {
  //   messages.forEach((message) => {
  //     console.info(message);
  //   });
  // }

  const handleTeamChange = (team) => {
    if (team) {
      setSelectedTeamId(team.teamId);
    } else {
      setSelectedTeamId(null);
    }
  };

  useEffect(() => {
    const updateMatchIds = competitionAdmin.updatedMatches.map(
      (m) => m.matchId,
    );
    setMatches((previousMatches) =>
      [
        ...previousMatches.filter((m) => !updateMatchIds.includes(m.matchId)),
        competitionAdmin.updatedMatches,
      ]
        .map((m) => {
          m.matchDateShort = formatDateDDMM(m.date);
          return m;
        })
        .sort(compareDates),
    );
  }, [competitionAdmin.updatedMatches]);

  useEffect(() => {
    if (response && !competition) {
      setCompetition(response.competition);
      setTeams(response.teams);
      const newMatches = response.matches
        .filter((m) => {
          return (
            m.leagueId !== 'kl' ||
            [2019, 2023].includes(m.competitionId) ||
            m.capturedMatch
          );
        })
        .map((m) => {
          m.matchDateShort = formatDateDDMM(m.date);
          return m;
        })
        .sort(compareDates);
      setMatches(newMatches);
      if (response.competition.leagueId === 'wk') {
        dispatchCompetitionAdmin({
          type: SET_COMPETITION_AND_COMPARE,
          payload: { competition: response.competition, matches: newMatches },
        });
      }

      if (response.competition.leagueId === 'wk') {
        const filterItems = response.matches
          .sort(compareDates)
          .map((m) => {
            m.matchDateShort = formatDateDDMM(m.date);
            return m;
          })
          .reduce(
            (acc, val) =>
              acc.includes(val.matchDateShort)
                ? acc
                : [...acc, val.matchDateShort],
            [],
          )
          .map((d) => {
            return {
              filterId: d,
              text: d,
              selected: d === formatDateDDMM(new Date()),
            };
          });

        if (filterItems.length && !filterItems.find((i) => i.selected)) {
          filterItems[0].selected = true;
        }
        setFilterItems(filterItems);
      }
      if (response.competition.leagueId === 'kl') {
        const allMatchRounds = response.matches.map((m) => m.matchRound);
        const filterItems = response.competition.roundsFilters.filter((f) =>
          allMatchRounds.some((num) => f.competitionRoundsArray.includes(num)),
        );
        if (filterItems.length) {
          filterItems[filterItems.length - 1].selected = true;
        }
        setFilterItems(filterItems);
      }
    }
  }, [competition, dispatchCompetitionAdmin, response]);

  if (!competition) {
    return (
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
    );
  }

  const leagueType = competition.leagueId;

  const currentFilterItem = filterItems.find((f) => f.selected);
  let displayMatches = matches;

  if (competition && currentFilterItem) {
    switch (leagueType) {
      case 'wk': {
        if (selectedTeamId) {
          displayMatches = matches.filter((m) =>
            [m.homeTeamId, m.awayTeamId].includes(selectedTeamId),
          );
        } else {
          displayMatches = matches.filter(
            (m) => m.matchDateShort === currentFilterItem.filterId,
          );
        }
        break;
      }
      case 'kl': {
        if (selectedTeamId) {
          if (hasKlData) {
            displayMatches = matches.filter(
              (m) =>
                [m.homeTeamId, m.awayTeamId].includes(selectedTeamId) &&
                currentFilterItem.competitionRoundsArray.includes(m.matchRound),
            );
          } else {
            displayMatches = matches.filter((m) =>
              [m.homeTeamId, m.awayTeamId].includes(selectedTeamId),
            );
          }
        } else {
          displayMatches = matches.filter((m) =>
            currentFilterItem.competitionRoundsArray.includes(m.matchRound),
          );
        }
        break;
      }
      default:
    }
  }

  const competitionHasCapturedMatches = matches.reduce(
    (acc, val) => (acc || val.capturedMatch ? true : acc),
    false,
  );

  const capturedMatches = matches
    .filter((m) =>
      selectedTeamId
        ? [m.homeTeamId, m.awayTeamId].includes(selectedTeamId)
        : true,
    )
    .filter((m) => m.capturedMatch)
    .map((m) => m.capturedMatch);

  const currentTabs = tabs.filter((tab) => {
    switch (tab.tabId) {
      case 'players':
        return (
          competition?.competitionSummary &&
          competition?.competitionSummary?.numberOfPlayers > 0
        );
      case 'divisions':
        return competition?.competitionSummary?.numberOfPlayers > 0;
      case 'pools':
        return competition.poolRanking.length;
      case 'ranking':
        return competition.competitionRanking?.length;
      default:
        return true;
    }
  });

  const handleSelectTopLevelTabId = (newTabId) => {
    dispatchUiState({
      type: SET_SELECTED_COMPETITION_TAB_ID,
      payload: { tabId: newTabId, tabType },
    });
  };

  const selectedTopLevelTab = currentTabs.find((t) => t.selected);
  const selectedTopLevelTabId = selectedTopLevelTab
    ? selectedTopLevelTab.tabId
    : null;

  const showElement = (elementName) => {
    switch (elementName) {
      case 'tabs': {
        return competition && (competition.leagueId === 'wk' || hasKlData);
      }
      case 'teamSelect': {
        return (
          competition.leagueId !== 'ek' &&
          !['pools', 'ranking'].includes(selectedTopLevelTabId) &&
          teams?.length > 0
        );
      }
      case 'setViewType': {
        return competitionHasCapturedMatches && leagueType !== 'ek';
      }
      case 'divisions': {
        return hasKlData && selectedTopLevelTab.tabId === 'divisions';
      }
      case 'players': {
        return (
          selectedTopLevelTab.tabId === 'players' &&
          teams &&
          (competition?.leagueId === 'wk' || hasKlData)
        );
      }
      case 'ranking': {
        return selectedTopLevelTab.tabId === 'ranking' && teams;
      }
      case 'pools': {
        return selectedTopLevelTab.tabId === 'pools' && teams;
      }
      case 'matchRoundsFilter': {
        return (
          selectedTopLevelTabId === 'matches' &&
          matches?.length > 0 &&
          viewType === 'list' &&
          (competition?.leagueId === 'wk' || hasKlData) &&
          (!selectedTeamId || hasKlData)
        );
      }
      case 'matchTiles': {
        return (
          selectedTopLevelTabId === 'matches' &&
          viewType === 'tiles' &&
          capturedMatches.length > 0
        );
      }
      case 'matchesList': {
        return (
          selectedTopLevelTabId === 'matches' &&
          viewType === 'list' &&
          displayMatches
        );
      }
      case 'noMatches': {
        return (
          selectedTopLevelTabId === 'matches' && displayMatches.length === 0
        );
      }
      case 'matches': {
        return selectedTopLevelTabId === 'matches';
      }
      default:
        return false;
    }
  };

  return (
    <Container>
      <SEO
        title={competition.competitionTitle}
        description={competition.competitionDescription}
        url={window.document.location}
        imageUrl={`${
          competition.featuredImage
            ? competition.featuredImage.substring(0, 5) === 'https'
              ? competition.featuredImage
              : `https://korfdata.s3.eu-central-1.amazonaws.com${competition.featuredImage}`
            : 'https://korfdata.s3.eu-central-1.amazonaws.com/images/TheAhoy.jpg'
        }`}
      />
      {competition.featuredImage && (
        <FeaturedImageWrapper
          aspectRatio={
            competition.featuredImageWidth
              ? `${competition.featuredImageWidth} / ${competition.featuredImageHeight}`
              : null
          }
        >
          <Image
            src={`${
              competition.featuredImage.substring(0, 5) === 'https'
                ? competition.featuredImage
                : `https://korfdata.s3.eu-central-1.amazonaws.com${competition.featuredImage}`
            }`}
          />
        </FeaturedImageWrapper>
      )}
      <HeaderWrapper
        colour={competition.colour}
        textColour={competition.textColour}
      >
        <CompetitionHeader competition={competition} noLink={true} />
        <UpcomingCompetitionText competition={competition} />
      </HeaderWrapper>
      {showElement('tabs') && (
        <Tabs
          tabs={currentTabs}
          setCurrentTabId={handleSelectTopLevelTabId}
          tabLevel={1}
        />
      )}

      <FilterRow>
        {showElement('teamSelect') && (
          <SelectSection>
            <ListSelector
              items={teams}
              itemKey="teamId"
              valueKey="teamName"
              width={400}
              placeholder="Select team"
              onChange={handleTeamChange}
              idRef="team"
            />
          </SelectSection>
        )}
        {showElement('setViewType') && (
          <SelectSection>
            <ViewIconWrapper
              size={30}
              active={viewType === 'list'}
              notClickable={viewType === 'list'}
              onClick={() => setViewType('list')}
            >
              <ViewListIcon />
            </ViewIconWrapper>
            <ViewIconWrapper
              size={30}
              active={viewType === 'tiles'}
              notClickable={viewType === 'tiles'}
              onClick={() => setViewType('tiles')}
            >
              <ViewTilesIcon />
            </ViewIconWrapper>
          </SelectSection>
        )}
      </FilterRow>
      {showElement('matchRoundsFilter') && (
        <MatchRoundsFilterRow>
          <FitlerLabel>Match rounds</FitlerLabel>
          <TagsSection>
            {filterItems.map((filterItem) => {
              return (
                <MetaButton
                  selected={filterItem.selected}
                  onClick={() =>
                    setFilterItems((prevFilterItems) => [
                      ...prevFilterItems.map((f) => {
                        f.selected = f.filterId === filterItem.filterId;
                        return f;
                      }),
                    ])
                  }
                  key={filterItem.filterId}
                  selectedColour={competition.colour}
                >
                  <ButtonText>{`${filterItem.text}`}</ButtonText>
                </MetaButton>
              );
            })}
          </TagsSection>
        </MatchRoundsFilterRow>
      )}

      <MatchesSection>
        {showElement('matchTiles') && (
          <MatchesTiles
            matches={capturedMatches}
            competitions={[competition]}
            teams={teams}
          />
        )}
        {showElement('matchesList') &&
          displayMatches.map((match, index) => {
            if (match.capturedMatch) {
              return (
                <MatchesListWithImage
                  key={match.matchId}
                  matches={[match.capturedMatch]}
                  teams={teams}
                  competitions={[competition]}
                  listIndex={index}
                  showDayHeaders={!!selectedTeamId}
                  filterItems={filterItems}
                />
              );
            } else {
              return (
                <WkMatchesList
                  key={match.matchId}
                  wkMatches={[match]}
                  teams={teams}
                  accentIndex={index % 2}
                />
              );
            }
          })}

        {showElement('noMatches') && (
          <DayWrapper>
            No matches to show - Competition information will appear here
          </DayWrapper>
        )}
      </MatchesSection>

      {showElement('players') && (
        <PlayersSection>
          {hasKlData ? (
            <KlCompetitionPlayers
              competition={competition}
              teams={teams}
              selectedTeamId={selectedTeamId}
            />
          ) : (
            <CommentaryCompetitionPlayersList
              competition={competition}
              teams={teams}
              selectedTeamId={selectedTeamId}
            />
          )}
        </PlayersSection>
      )}
      {showElement('ranking') && (
        <CompetitionRankings competition={competition} teams={teams} />
      )}
      {showElement('pools') && (
        <CompetitionPools competition={competition} teams={teams} />
      )}

      {showElement('divisions') && (
        <KlDivisionsList
          competitionId={competitionId}
          selectedTeamId={selectedTeamId}
        />
      )}
    </Container>
  );
};
export default Competition;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0 auto;
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  color: ${(props) => props.theme.colours.mainColour};
  align-items: center;
  padding-top: 70px;
  min-height: 100vh * 2;
`;

const FeaturedImageWrapper = styled.div`
  display: flex;
  width: 100%;
  aspect-ratio: ${(props) => (props.aspectRatio ? props.aspectRatio : null)};
`;

const MatchesSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const PlayersSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const SelectSection = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  font-size: 22px;
  padding: 5px;
  align-items: center;

  max-width: ${(props) => props.theme.layout.maxAppWidth / 2}px;
`;

const TagsSection = styled.div`
  display: flex;
  flex-direction: row;
  font-size: 22px;
  padding: 0 5px;
  align-items: center;
  flex-wrap: wrap;
`;

const Image = styled.img`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const DayWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: auto;
  align-items: center;
  font-size: 25px;
  opacity: 0.7;
  padding: 10px;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const MatchRoundsFilterRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  font-size: 22px;
  padding: 5px;
  align-items: center;
  justify-content: flex-start;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const FilterRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  font-size: 22px;
  padding: 5px;
  align-items: center;
  justify-content: center;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const ViewIconWrapper = styled(IconWrapper)`
  opacity: ${(props) => (props.active ? 1 : 0.5)};
`;

const HeaderWrapper = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
`;

const MetaButton = styled.div`
  display: flex;
  position: relative;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  opacity: 0.8;
  border: ${(props) =>
    props.selected
      ? `2px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : '2px solid transparent'};
  &:hover {
    opacity: 1;
    border: ${(props) =>
      `2px solid ${props.theme.commentary.colours.buttonBorderActive}`};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  font-size: 18px;
  width: ${(props) => (props.width ? props.width : null)}px;
  cursor: pointer;
  border-radius: 5px;
  margin: 5px 5px 0 5px;
  height: 32px;
  color: ${(props) => props.theme.commentary.colours.buttonTextColour};
  background-color: ${(props) =>
    props.selected ? props.selectedColour : null};
  justify-content: center;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  padding: 2px;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

const FitlerLabel = styled.div`
  display: flex;
  flex-direction: row;
  padding: 10px 5px 5px 5px;
  margin-top: 5px;
  text-transform: uppercase;
  font-size: 12px;
`;

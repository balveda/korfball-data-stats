import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { Audio } from 'react-loader-spinner';

import { FilterList as FilterIcon } from '@styled-icons/material/FilterList';
import { KeyboardArrowDown as MoreIcon } from '@styled-icons/material/KeyboardArrowDown';
import { KeyboardArrowUp as LessIcon } from '@styled-icons/material/KeyboardArrowUp';

import CompetitionDetails from 'components/CompetitionDetails';
import LeaguesFilter from '../components/common/LeaguesFilter';
import PanelRow from '../components/common/PanelRow';
import SpriteIcon from './../components/common/SpriteIcon';

import { compareStartDates } from '../utils/commentaryHelperFunctions';

import { useAsync } from '../hooks/useAsync';
import { client } from '../api/api-client';

import useCompetitionAdmin from './../hooks/useCompetitionAdmin';
import { SET_COMPETITIONS_AND_COMPARE } from 'hooks/useCompetitionAdminTypes';

const fetchCompetitions = async ({
  runFetchCompetitions,
  setCompetitions,
  startIndex,
  endIndex,
  setLeagues,
  dispatchCompetitionAdmin,
}) => {
  runFetchCompetitions(
    client(`/api/competitions/allCompetitions/${startIndex}/${endIndex}`, {}),
  ).then((response) => {
    const { competitions, leagues } = response;
    setCompetitions((previousCompetitions) =>
      [
        ...previousCompetitions.filter(
          (competition) =>
            !competitions.find(
              (c) => c.competitionId === competition.competitionId,
            ),
        ),
        ...competitions,
      ]
        .sort(compareStartDates)
        .map((competition) => {
          const leagueCompetitions = competitions.filter(
            (c) => c.leagueId === competition.leagueId,
          );
          competition.showDetails =
            startIndex === 0 &&
            leagueCompetitions.indexOf(
              leagueCompetitions.find(
                (c) => c.competitionId === competition.competitionId,
              ),
            ) === 0
              ? true
              : competition.showDetails;
          return competition;
        }),
    );
    setLeagues((previousLeagues) => [
      ...previousLeagues.filter(
        (league) => !leagues.find((c) => c.leagueId === league.leagueId),
      ),
      ...leagues,
    ]);
    if (startIndex === 0) {
      dispatchCompetitionAdmin({
        type: SET_COMPETITIONS_AND_COMPARE,
        payload: {
          competitions: competitions.filter((c) => c.leagueId === 'wk'),
        },
      });
    }
  });
};

const INITIAL_NUMBER_OF_IKF_COMPETITIONS_TO_LOAD = 10;

const Competitions = () => {
  let {
    run: runFetchCompetitions,
    isLoading: isLoadingFetchCompetitions,
    //  isSuccess
  } = useAsync();
  const [leagues, setLeagues] = useState([]);
  const [competitions, setCompetitions] = useState([]);
  const { dispatchCompetitionAdmin, messages } = useCompetitionAdmin();

  if (messages.length) {
    messages.forEach((message) => {
      console.info(message);
    });
  }

  useEffect(() => {
    if (competitions.length === 0 && !isLoadingFetchCompetitions) {
      fetchCompetitions({
        runFetchCompetitions,
        setCompetitions,
        setLeagues,
        startIndex: 0,
        endIndex: INITIAL_NUMBER_OF_IKF_COMPETITIONS_TO_LOAD,
        dispatchCompetitionAdmin,
      });
    }
  }, [
    competitions.length,
    dispatchCompetitionAdmin,
    isLoadingFetchCompetitions,
    runFetchCompetitions,
  ]);

  const handleLeagueFilter = (leagues) => {
    setLeagues(leagues);
  };

  const handleShowMoreCompetitions = () => {
    if (competitions.length)
      fetchCompetitions({
        runFetchCompetitions,
        setCompetitions,
        setLeagues,
        startIndex: INITIAL_NUMBER_OF_IKF_COMPETITIONS_TO_LOAD,
        endIndex: 9999,
        dispatchCompetitionAdmin,
      });
  };

  const activeLeagueIds = leagues.reduce((acc, val) => {
    return val.active ? [...acc, val.leagueId] : acc;
  }, []);

  const displayCompetitions = competitions
    ? competitions.filter((c) => activeLeagueIds.includes(c.leagueId))
    : [];

  const handleShowCompetitionDetails = ({ competitionId, showDetails }) => {
    setCompetitions((previousCompetitions) => [
      ...previousCompetitions.map((competition) => {
        competition.showDetails =
          competition.competitionId === competitionId
            ? showDetails
            : competition.showDetails;
        return competition;
      }),
    ]);
  };

  return (
    <Container>
      {competitions.length === 0 && (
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
      )}
      {leagues.length > 0 && (
        <SelectRow>
          <IconWrapper size={32}>
            <FilterIcon />
          </IconWrapper>
          <LeaguesFilter
            leagues={leagues}
            handleLeagueFilter={handleLeagueFilter}
            filterOneLeague={true}
          />
        </SelectRow>
      )}
      <CompetitionsContainer>
        {displayCompetitions.map((competition, index) => {
          return (
            <CompetitionWrapper key={competition.competitionId}>
              <CompetitionRow
                accent={index % 2 === 0}
                active={competition.showDetails}
              >
                <SpriteIcon item={competition} height={20} />
                <CompetitionTitle
                  to={`/competition/${competition.competitionId}`}
                >
                  {competition.competitionName}
                </CompetitionTitle>
                <MoreLessIconWrapper
                  size={34}
                  onClick={() =>
                    handleShowCompetitionDetails({
                      competitionId: competition.competitionId,
                      showDetails: !competition.showDetails,
                    })
                  }
                >
                  {competition.showDetails ? <LessIcon /> : <MoreIcon />}
                </MoreLessIconWrapper>
              </CompetitionRow>
              {competition.competitionSummary && competition.showDetails && (
                <CompetitionDetails competition={competition} />
              )}
            </CompetitionWrapper>
          );
        })}

        {activeLeagueIds.includes('wk') &&
          competitions.filter((c) => c.leagueId === 'wk').length <=
            INITIAL_NUMBER_OF_IKF_COMPETITIONS_TO_LOAD && (
            <CompetitionRow accent={true}>
              <ShowMoreWrapper onClick={() => handleShowMoreCompetitions()}>
                <ShowMoreText>show all</ShowMoreText>
                <IconWrapper size={22} clickable>
                  <MoreIcon />
                </IconWrapper>
              </ShowMoreWrapper>
            </CompetitionRow>
          )}
      </CompetitionsContainer>
    </Container>
  );
};

export default Competitions;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  height: 100%;
  padding: 60px 10px 5px 5px;
  min-height: calc(100vh - 50px);
  width: 100%;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
`;

const CompetitionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  ${'' /* border: 1px solid pink; */}
`;

const SelectRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  font-size: 22px;
  padding: 5px;
  margin: 10px 0;
  align-items: center;
  @media (${(props) => props.theme.device.laptop}) {
    flex-direction: row;
  }
`;

const CompetitionRow = styled(PanelRow)`
  display: flex;
  position: relative;
  width: 100%;
  padding: 10px 5px;
  border: 1px solid
    ${(props) =>
      props.active ? props.theme.colours.whiteOpacity20 : 'transparent'};
  border-bottom: 1px solid transparent;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
`;

const CompetitionTitle = styled(Link)`
  display: flex;
  color: white;
  font-size: 20px;
  text-decoration: none;
  white-space: nowrap;
  &:hover,
  &:active {
    outline: none;
  }
  font-size: 16px;
  margin-left: 8px;
  @media (${(props) => props.theme.device.mobileL}) {
    font-size: 22px;
  }
`;

const CompetitionsContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  align-items: center;
  width: 100%;
  justify-content: flex-start;
  /* background-color: ${(props) => props.theme.colours.buttonBackground}; */
  @media (${(props) => props.theme.device.laptop}) {
    flex-direction: row;
    justify-content: space-between;
  }
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const IconWrapper = styled.svg`
  display: flex;
  color: ${(props) => props.textColour};
  fill: ${(props) => props.colour};
  height: ${(props) => (props.size ? `${props.size}px` : '14px')};
  width: ${(props) => (props.size ? `${props.size}px` : '14px')};
  margin-left: ${(props) => (props.right ? 'auto' : '')};
  padding: 2px;
  opacity: 0.8;
`;

const ShowMoreWrapper = styled.div`
  display: flex;
  align-items: center;
  padding: 5px;
  min-height: 40px;
  margin: 0 auto;
  justify-content: center;
  cursor: pointer;
`;

const ShowMoreText = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
`;

const MoreLessIconWrapper = styled(IconWrapper)`
  position: absolute;
  top: 8px;
  right: 4px;
  cursor: pointer;
`;

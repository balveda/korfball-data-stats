import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { Audio } from "react-loader-spinner";

import useFetch from "../hooks/useFetch";

import LeaguesFilter from "../components/common/LeaguesFilter";
import TeamsExplorerPanel from "../components/TeamsExplorerPanel";
import TeamPanel from "../components/TeamPanel";

import {
  getWinLoseFromDataAttributeAdvantage,
  createChartStats,
} from "../utils/chartsFunctions";

import { teamsExplorerChartsConfig } from "../data/chartsConfig";

const TeamsExplorerPage = () => {
  const [teams, setTeams] = useState();
  const [selectedTeam, setSelectedTeam] = useState();
  const [competitions, setCompetitions] = useState();
  const [leagues, setLeagues] = useState();
  const [averageData, setAverageData] = useState();

  const dataAttributes = teamsExplorerChartsConfig[0].dataAttributes;

  if (leagues) {
    dataAttributes.map((dataAttribute) => {
      dataAttribute.winLossFactor = getWinLoseFromDataAttributeAdvantage(
        dataAttribute.dataAttribute,
        leagues
      );

      return dataAttribute;
    });
  }

  const { response } = useFetch(`/api/teams/getTeamExplorerData`);

  const handleLeagueFilter = (leagues) => {
    setLeagues(leagues);
    setAverageData(
      createChartStats(
        leagues.filter((l) => l.active).map((l) => l.leagueStats)
      )
    );
    if (
      selectedTeam &&
      !leagues.find((l) => l.leagueId === selectedTeam.leagueId && l.active)
    ) {
      const newSortedTeams = [...teams].filter((t) =>
        [...leagues.filter((l) => l.active).map((l) => l.leagueId)].includes(
          t.league
        )
      );
      setSelectedTeam(newSortedTeams[0]);
    }
  };

  useEffect(() => {
    if (response && !teams) {
      setCompetitions(response.competitions);
      setLeagues(response.leagues);
      const decoratedTeams = response.teams.map((team) => {
        Object.assign(team, createChartStats([team.teamStats]));
        const league = response.leagues.find(
          (league) => league.leagueId === team.league
        );
        team.colour = league.colour;
        team.textColour = league.textColour;
        return team;
      });
      setTeams(decoratedTeams);
      setAverageData(
        createChartStats(response.leagues.map((l) => l.leagueStats))
      );
    }
  }, [leagues, response, teams]);

  return (
    <Container>
      {!teams && (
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
      <HeaderSection>
        {leagues && (
          <SelectRow>
            <FilterLabel>Leagues: </FilterLabel>
            <LeaguesFilter
              leagues={leagues}
              handleLeagueFilter={handleLeagueFilter}
              filterOneLeague={true}
            />
          </SelectRow>
        )}
      </HeaderSection>
      {teams && (
        <TeamsExplorerPanel
          teams={teams}
          competitions={competitions}
          leagues={leagues}
        />
      )}
      <BottomSection>
        {selectedTeam && (
          <TeamSection>
            <TeamPanel
              teams={teams}
              team={selectedTeam}
              competitions={competitions}
              setTeams={setTeams}
              setSelectedTeam={setSelectedTeam}
              dataAttributes={dataAttributes}
              leagues={leagues}
              averageData={averageData}
            />
          </TeamSection>
        )}
      </BottomSection>
    </Container>
  );
};

export default TeamsExplorerPage;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  padding: 60px 5px 5px 5px;
  height: calc(100vh - 50px);
  min-height: calc(100vh - 50px);
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
  position: relative;
`;

const HeaderSection = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 120px;
  margin-bottom: 20px;
  width: 100%;
  margin-top: 30px;
  @media (min-width: 820px) {
    padding-bottom: 0;
    margin-top: 0;
    margin-bottom: 0;
  }
`;

const BottomSection = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100%;
  background-color: ${(props) => props.theme.colours.blackOpacity20};
`;

const TeamSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  flex: 1;
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
  padding: 60px 10px 0 10px;
  @media (min-width: 820px) {
    padding: 0;
    position: relative;
    width: 50%;
    height: calc(100%-40px);
  }
`;

const SelectRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  font-size: 22px;
  padding: 5px;
  align-items: center;
  @media (min-width: 820px) {
    flex-direction: row;
  }
  color: white;
`;

const FilterLabel = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
  font-size: 14px;
  padding: 5px;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

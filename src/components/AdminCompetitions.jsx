import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useAuth0 } from "@auth0/auth0-react";
import { Link } from "react-router-dom";

import { useAsync } from "../hooks/useAsync";
import { client } from "../api/api-client";

import LeaguesFilter from "./common/LeaguesFilter";

import SpriteIcon from "./common/SpriteIcon";
import CustomIcon from "./common/CustomIcon";
import PanelRow from "./common/PanelRow";

async function fetchData({
  getAccessTokenSilently,
  run,
  setCompetitions,
  setLeagues,
}) {
  const token = await getAccessTokenSilently();
  run(client("/api/dashboard/manageCompetitions", {}, token)).then((data) => {
    setCompetitions(data.competitions);
    setLeagues(data.leagues);
  });
}

const AdminCompetitions = () => {
  const { getAccessTokenSilently } = useAuth0();
  const { run } = useAsync();
  const [competitions, setCompetitions] = useState([]);
  const [leagues, setLeagues] = useState([]);

  useEffect(() => {
    fetchData({
      getAccessTokenSilently,
      run,
      setCompetitions,
      setLeagues,
    });
  }, [getAccessTokenSilently, run]);

  const handleLeagueFilter = (newLeagues) => {
    setLeagues(newLeagues);
  };

  const activeLeagueIds = leagues.reduce((acc, val) => {
    return val.active ? [...acc, val.leagueId] : acc;
  }, []);

  return (
    <Container>
      <PanelRow>
        <LeaguesFilter
          leagues={leagues}
          handleLeagueFilter={handleLeagueFilter}
          filterOneLeague={true}
        />
      </PanelRow>
      {competitions
        .filter((c) => activeLeagueIds.includes(c.leagueId))
        .map((competition) => {
          const { numberOfMatches, numberOfActions, numberOfCapturedMatches } =
            competition.competitionSummary;
          return (
            <Section key={competition.competitionId}>
              <CompetitionRow>
                <SpriteIcon item={competition} height={20} />

                <CompetitionTitleLink
                  to={`/admin-competition/${competition.competitionId}`}
                >
                  {competition.competitionTitle
                    ? competition.competitionTitle
                    : competition.title}
                </CompetitionTitleLink>
                <StatusesWrapper>
                  <StatusWrapper>
                    <CustomIcon size={22} iconType="matchControl" />
                    <StatusStat>{numberOfMatches}</StatusStat>
                  </StatusWrapper>
                  <StatusWrapper>
                    <CustomIcon size={22} iconType="actionsIcon" />
                    <StatusStat>{numberOfActions}</StatusStat>
                  </StatusWrapper>
                  <StatusWrapper>
                    <CustomIcon size={22} iconType="tagIcon" />
                    <StatusStat>{numberOfCapturedMatches}</StatusStat>
                  </StatusWrapper>
                </StatusesWrapper>
              </CompetitionRow>
            </Section>
          );
        })}
    </Container>
  );
};

export default AdminCompetitions;

const Container = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  justify-content: center;
  margin: 10px auto;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  line-height: 1.4;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const CompetitionRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  align-items: center;
  height: 40px;
  padding-left: 5px;
  margin: 5px 0;
`;

const CompetitionTitleLink = styled(Link)`
  display: flex;
  color: white;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  text-decoration: none;
  white-space: nowrap;
  &:hover,
  &:active {
    text-decoration: underline;
    outline: none;
  }
  margin-left: 5px;
`;

const StatusWrapper = styled.div`
  display: flex;
  align-items: center;
  padding: 0 5px;
  opacity: 0.6;
  font-size: ${(props) => props.theme.commentary.fontSizes.text9}px;
`;

const StatusStat = styled.div`
  display: flex;
  width: 30px;
  text-align: right;
  padding-left: 5px;
`;

const StatusesWrapper = styled.div`
  display: flex;
  margin-left: auto;
`;

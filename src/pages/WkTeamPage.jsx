import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useParams } from "react-router-dom";

import { Audio } from "react-loader-spinner";
import SEO from "../components/common/HelmetSEO";
import { useUiState } from "context/UiContext";

import useFetch from "../hooks/useFetch";
import CommentaryTeamMatches from "../components/commentary/CommentaryTeamMatches";
import CommentaryTeamStatistics from "../components/commentary/CommentaryTeamStatistics";
import WkPlayersList from "components/WkPlayersList";
import WkDivisionsList from "components/WkDivisionsList";
import SpriteIcon from "components/common/SpriteIcon";
import Tabs from "components/common/Tabs";

const WkTeamPage = () => {
  const uiState = useUiState();
  const { teamUrl } = useParams();
  const [competitions, setCompetitions] = useState();
  const [teams, setTeams] = useState();
  const [matches, setMatches] = useState();
  const [team, setTeam] = useState();
  const [tabs, setTabs] = useState(uiState.teamTabs);

  const fetchUrl = `/api/teams/getWkTeamData/${teamUrl}`;
  const { response, isLoading } = useFetch(fetchUrl);
  useEffect(() => {
    if (response && !teams) {
      window.scrollTo(0, 0);
      const team = response.teams.find((t) => t.teamUrl === teamUrl);
      setTeam(team);

      const historicalCompetitions = response.matches
        .filter((m) => m.year)
        .reduce(
          (acc, val) => (acc.includes(val.year) ? acc : [...acc, val.year]),
          []
        )
        .map((year) => {
          return {
            competitionId: year,
            competitionTitle: `World Championships ${year}`,
            colour: "#004e98",
            textColour: "white",
            logoDimensions: { width: 61, height: 60 },
            logoIdentifier: "IKFLogo",
            leagueId: "wk",
            logoType: "customLogos1",
          };
        });
      setCompetitions(
        [...response.competitions, ...historicalCompetitions].map((c, i) => {
          c.expanded = i === 0;
          const competitionRanking = c.competitionRanking;
          const teamCompetitionRanking = competitionRanking
            ? competitionRanking.find((t) => t.team_id === team.teamId)
            : null;
          c.teamRanking = teamCompetitionRanking
            ? teamCompetitionRanking.ranking
            : null;
          c.numberOfTeams = competitionRanking
            ? competitionRanking.length
            : null;
          if (c.competitionId === 156 && team.teamId === 58) {
            c.teamRanking = 2;
          }
          return c;
        })
      );
      setTeams(
        response.teams.map((t) => {
          t.visible = true;
          return t;
        })
      );
      setMatches(
        response.matches.map((match) => {
          if (match.historicalMatchId) {
            match.matchId = match.historicalMatchId;
            match.competitionId = match.year;
            match.finished = 1;
          }
          return match;
        })
      );
    }
  }, [response, teamUrl, teams]);

  const handleSelectTopLevelTabId = (newTabId) => {
    setTabs((previousTabs) => [
      ...previousTabs.map((tab) => {
        tab.selected = tab.tabId === newTabId;
        return tab;
      }),
    ]);
  };

  const selectedTopLevelTabId = tabs.find((t) => t.selected).tabId;

  return (
    <Container>
      {isLoading && (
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
      {team && (
        <SEO
          title={team.teamName}
          description={team.teamName}
          url={window.document.location}
        />
      )}
      {team && (
        <TeamHeader>
          <SpriteIcon item={team} height={28} />{" "}
          <TeamName longName={team.teamName?.length > 24}>
            {team.teamName}
          </TeamName>
        </TeamHeader>
      )}
      <Tabs
        tabs={tabs}
        setCurrentTabId={handleSelectTopLevelTabId}
        tabLevel={1}
      />
      {team && (
        <InnerContainer>
          <ContentWrapper>
            {selectedTopLevelTabId === "matches" && (
              <CommentaryTeamMatches
                teamId={team.teamId}
                teams={teams}
                matches={matches}
                competitions={competitions}
              />
            )}
            {selectedTopLevelTabId === "players" && (
              <WkPlayersList team={team} />
            )}
            {selectedTopLevelTabId === "divisions" && (
              <WkDivisionsList team={team} />
            )}
            {selectedTopLevelTabId === "statistics" && (
              <CommentaryTeamStatistics team={team} />
            )}
          </ContentWrapper>
        </InnerContainer>
      )}
    </Container>
  );
};

export default WkTeamPage;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto 0 auto;
  padding-top: 50px;
  min-height: calc(100vh - 50px);
  width: 100%;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
  margin: 0 auto;
  padding: 80px 5px 5px 5px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const ContentWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
  margin: 0 auto;
`;

const TeamName = styled.div`
  display: flex;
  font-size: 38px;
  margin-left: 10px;
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  width: 100%;
`;

const TeamHeader = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  position: relative;
  margin: 22px 0;
  justify-content: center;
`;

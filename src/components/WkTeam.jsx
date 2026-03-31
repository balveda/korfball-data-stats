import React, { useState, useEffect } from "react";
import styled from "styled-components";

import Switch from "react-switch";
import { Edit } from "@styled-icons/material/Edit";
import { Audio } from "react-loader-spinner";

import SpriteIcon from "./common/SpriteIcon";
import useFetch from "../hooks/useFetch";
import CommentaryTeamMatches from "./commentary/CommentaryTeamMatches";
// import CommentaryTeamStatistics from "./commentary/CommentaryTeamStatistics";
import CustomIcon from "./common/CustomIcon";

import CommentaryWkEditTeam from "../components/commentary/CommentaryWkEditTeam";

const worldChampionshipCompetitionIds = [
  29, 62, 89, 109, 119, 156, 1978, 1984, 1987, 1991, 1995, 1999, 2003,
];

const WkTeam = ({
  teamUrl,
  competitionId,
  handleSaveTeam,
  editTeam,
  setEditTeam,
  matchTeams,
}) => {
  const [competitions, setCompetitions] = useState();
  const [teams, setTeams] = useState();
  const [matches, setMatches] = useState();
  const [team, setTeam] = useState();
  const [showOnlyWKCData, setShowOnlyWKCData] = useState(false);

  const fetchUrl = `/api/teams/getWkTeamData/${teamUrl}${
    competitionId ? `/${competitionId}` : ``
  }`;
  const { response, isLoading } = useFetch(fetchUrl);

  useEffect(() => {
    if (response && !teams) {
      const team = response.teams.find((t) => t.teamUrl === teamUrl);
      const matchTeam = matchTeams.find((t) => t.teamId === team.teamId);
      window.scrollTo(0, 0);
      setCompetitions(response.competitions);
      setTeams(
        response.teams.map((t) => {
          t.visible = true;
          return t;
        })
      );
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
          c.expanded = i === 0 || c.competitionId === competitionId;
          const competitionRanking = c.competitionRanking;
          const teamCompetitionRanking = competitionRanking
            ? competitionRanking.find((t) => t.team_id === team.teamId)
            : null;
          c.teamRanking = teamCompetitionRanking
            ? teamCompetitionRanking.ranking
            : null;
          c.numberOfTeams = teamCompetitionRanking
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

      setTeam({ ...team, teamName: matchTeam.teamName });
    }
  }, [competitionId, response, teamUrl, teams, matchTeams]);

  const handleShowOnlyWKCData = (newState) => {
    setShowOnlyWKCData(newState);
  };
  const handleSetEditTeam = (team) => {
    setEditTeam(team);
  };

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
        <InnerContainer>
          <TeamHeader>
            <SpriteIcon item={team} height={22} />
            <TeamName longName={team.teamName?.length > 24}>
              {team.teamName}
            </TeamName>
            <IconsWrapper>
              {setEditTeam && (
                <EditIcon onClick={() => handleSetEditTeam(team)} />
              )}
            </IconsWrapper>
            <MetaButtonExternalLink
              href={`/wkTeam/${team.teamUrl}`}
              target="_blank"
            >
              <LinkText>View more</LinkText>
              <CustomIcon iconType="ballOver" size={24} />
            </MetaButtonExternalLink>
          </TeamHeader>
          {editTeam && (
            <CommentaryWkEditTeam
              editTeam={editTeam}
              handleSaveTeam={handleSaveTeam}
              handleSetEditTeam={handleSetEditTeam}
            />
          )}
          {worldChampionshipCompetitionIds.includes(competitionId) && (
            <MatchesHeader>
              <OptionLabel>Show only World Championships results</OptionLabel>
              <ToggleSwitch
                height={20}
                width={40}
                checkedIcon={true}
                onChange={(state) => {
                  handleShowOnlyWKCData(state);
                }}
                checked={showOnlyWKCData}
              />
            </MatchesHeader>
          )}

          <CommentaryTeamMatches
            teamId={team.teamId}
            teams={teams}
            matches={matches}
            competitions={competitions}
            showOnlyWKCData={showOnlyWKCData}
          />
        </InnerContainer>
      )}
    </Container>
  );
};

export default WkTeam;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-top: 5px;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
  margin: 0 auto;
  min-height: 80vh;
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
  margin-bottom: 10px;
  padding-top: 5px;
  padding-left: 10px;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const TeamName = styled.div`
  display: flex;
  font-size: ${(props) => (props.longName ? "20px" : "30px")};
  margin-left: 10px;
`;

const ToggleSwitch = styled(Switch)`
  margin-top: 3px;
  margin-left: 5px;
`;

const MatchesHeader = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0 10px;
`;

const OptionLabel = styled.div`
  display: flex;
  margin-left: auto;
`;

const MetaButtonExternalLink = styled.a`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px 10px;
  padding-left: 3px;
`;

const LinkText = styled.div`
  display: flex;
`;

const IconsWrapper = styled.div`
  display: flex;
  margin-bottom: 10px;
  margin-top: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    margin-bottom: 0;
    margin-top: 0;
  }
`;

const EditIcon = styled(Edit)`
  cursor: pointer;
  align-item: left;
  height: 32px;
  width: 32x;
  margin-left: 10px;
  margin-top: 0;
  opacity: 0.8;
  border-radius: 50%;
  padding: 5px;
  opacity: 0.8;
  border: 1px solid transparent;
  &:hover {
    opacity: 1;
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  }
`;

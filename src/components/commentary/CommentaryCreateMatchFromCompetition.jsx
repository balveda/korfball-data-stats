import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { useNavigate } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";

import { useAsync } from "../../hooks/useAsync";
import { client } from "../../api/api-client";

import ListSelector from "../common/ListSelector";

import { createCommentaryMatchForCompetition } from "../../api/apiFunctions";

async function fetchData({ run, setTeams, competitionName }) {
  run(
    client(
      `/api/commentary/getCommentaryBaseTeamsForCompetition/${competitionName}`,
      {}
    )
  ).then((data) => {
    setTeams(data.teams);
  });
}

const handleCreateMatch = async ({
  homeTeam,
  awayTeam,
  competitionName,
  getAccessTokenSilently,
  navigate,
}) => {
  const token = await getAccessTokenSilently();
  createCommentaryMatchForCompetition({
    homeTeam,
    awayTeam,
    competitionName,
    token,
    navigate,
  });
};

const CommentaryCreateMatchFromCompetition = ({ competitionName }) => {
  const { run } = useAsync();
  const { getAccessTokenSilently } = useAuth0();
  const navigate = useNavigate();

  const [teams, setTeams] = useState([]);
  const [homeTeam, setHomeTeam] = useState(null);
  const [awayTeam, setAwayTeam] = useState(null);

  useEffect(() => {
    fetchData({
      run,
      setTeams,
      competitionName,
    });
  }, [competitionName, run]);

  const handleSetTeam = ({ team, homeVsAway }) => {
    if (homeVsAway === "home") {
      setHomeTeam(team);
    }
    if (homeVsAway === "away") {
      setAwayTeam(team);
    }
  };

  const onChangeHomeTeam = (team) => {
    handleSetTeam({ team, homeVsAway: "home" });
  };

  const onChangeAwayTeam = (team) => {
    handleSetTeam({ team, homeVsAway: "away" });
  };

  const availableTeams = teams.filter((t) => {
    return (
      (homeTeam ? t.teamId !== homeTeam.teamId : true) &&
      (awayTeam ? t.teamId !== awayTeam.teamId : true)
    );
  });

  return (
    <Container>
      {teams.length > 0 && (
        <TeamsRow>
          <TeamSection>
            <Label>Home:</Label>
            <SelectWrapper>
              <ListSelector
                items={availableTeams}
                itemKey="teamId"
                valueKey="teamName"
                width={300}
                placeholder="Select home team"
                onChange={onChangeHomeTeam}
                idRef="homeCommentaryTeam"
                logoLocation="https://korfdata.s3.eu-central-1.amazonaws.com"
              />
            </SelectWrapper>
          </TeamSection>
          <TeamSection>
            <Label>Away:</Label>
            <SelectWrapper>
              <ListSelector
                items={availableTeams}
                itemKey="teamId"
                valueKey="teamName"
                width={300}
                placeholder="Select away team"
                onChange={onChangeAwayTeam}
                idRef="awayCommentaryTeam"
                logoLocation="https://korfdata.s3.eu-central-1.amazonaws.com"
              />
            </SelectWrapper>
          </TeamSection>
        </TeamsRow>
      )}
      <ButtonsRow>
        {homeTeam && awayTeam && (
          <MetaButton>
            <ButtonText
              onClick={() =>
                handleCreateMatch({
                  homeTeam,
                  awayTeam,
                  competitionName,
                  getAccessTokenSilently,
                  navigate,
                })
              }
            >
              Create match
            </ButtonText>
          </MetaButton>
        )}
      </ButtonsRow>
    </Container>
  );
};

export default CommentaryCreateMatchFromCompetition;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
  background-color: ${(props) => props.theme.commentary.colours.mainBackground};
  padding: 10px 0 5px 0;
  align-items: center;
  min-height: 100px;
  justify-content: center;
`;

const TeamsRow = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  align-items: center;
`;

const ButtonsRow = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  align-items: center;
`;

const TeamSection = styled.div`
  display: flex;
  flex-direction: row;
  flex: 1;
  align-items: center;
`;

const Label = styled.div`
  display: flex;
  width: 70px;
  margin-right: auto;
  padding-left: 10px;
  opacity: 0.8;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 2px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  height: 40px;
  padding: 5px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `2px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : "2px solid transparent"};
  user-select: none;
  margin: 10px auto;
  @media (${(props) => props.theme.device.tablet}) {
    margin: 10px 10px 10px auto;
    flex-direction: row;
  }
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  width: ${[(props) => (props.width ? props.width : null)]};
`;

const SelectWrapper = styled.div`
  display: flex;
  flex-direction: row;
  margin: 5px 10px;
  align-iems: center;
`;

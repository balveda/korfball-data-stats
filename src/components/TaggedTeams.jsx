import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";

import useFetch from "../hooks/useFetch";

import { Audio } from "react-loader-spinner";

import ListSelector from "./common/ListSelector";
import AllTeamsTable from "./AllTeamsTable";

const TaggedTeams = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState();
  const { response } = useFetch(`/api/teams/allTaggedTeams`);

  useEffect(() => {
    if (response && !teams) {
      setTeams(response.teams);
    }
  }, [response, teams]);

  const handleTeamChange = (team) => {
    if (team) {
      navigate(`/team/${team.teamUrl}`);
    }
  };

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
      {teams && (
        <SelectRow>
          <ListSelector
            items={teams}
            itemKey="wkTeamId"
            valueKey="teamName"
            width={400}
            placeholder="Search for team"
            onChange={handleTeamChange}
            idRef="team"
          />
        </SelectRow>
      )}
      {teams && <AllTeamsTable teams={teams} />}
    </Container>
  );
};

export default TaggedTeams;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  max-width: ${(props) => props.theme.layout.maxAppWidth / 2}px;
  margin: 0 auto;
`;

const SelectRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  font-size: 22px;
  align-items: center;
  padding: 5px;
  justify-content: center;
  margin-top: 10px;
  @media (min-width: 820px) {
    flex-direction: row;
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

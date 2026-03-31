import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useParams, useNavigate } from "react-router-dom";

import useFetch from "../hooks/useFetch";
import SEO from "../components/common/HelmetSEO";
import { Audio } from "react-loader-spinner";

import TeamInformation from "../components/TeamInformation";

const Team = () => {
  const { pathTeamName } = useParams();
  const navigate = useNavigate();
  const [teamData, setTeamData] = useState();
  const [teams, setTeams] = useState();
  const [competitions, setCompetitions] = useState();

  const { response } = useFetch(
    `/api/teams/getTeamDataFromTeamUrl/${pathTeamName}`
  );

  useEffect(() => {
    if (response && response.error) {
      navigate("/page-not-found");
      return;
    }
    if (response && !teamData) {
      setTeamData(response.teamData);
      setCompetitions(response.competitions);
      setTeams(response.teams);
    }
  }, [navigate, response, teamData]);

  return (
    <Container>
      {teamData && (
        <SEO
          title={teamData.wkTeam.teamName}
          description={teamData.wkTeam.teamName}
          url={window.document.location}
        />
      )}
      {!teamData && (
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
      {teamData && (
        <TeamInformation
          competitions={competitions}
          teamData={teamData}
          teams={teams}
        />
      )}
    </Container>
  );
};

export default Team;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto 0 auto;
  padding-top: 50px;
  min-height: calc(100vh - 50px);
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  margin: 0 auto 0 auto;
  padding: 60px 5px 5px 5px;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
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

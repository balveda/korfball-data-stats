import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useAuth0 } from "@auth0/auth0-react";
import { Audio } from "react-loader-spinner";

import { useAsync } from "../hooks/useAsync";
import { client } from "../api/api-client";

import CaptureCompetitionMatches from "./CaptureCompetitionMatches";

async function fetchData({
  getAccessTokenSilently,
  run,
  client,
  setMatches,
  setTeams,
  setCompetition,
  reset,
  competitionId,
  competitions,
}) {
  const token = await getAccessTokenSilently();
  run(
    client(
      `/api/captureNewMatch/captureCompetition/${competitionId}`,
      {},
      token
    )
  ).then((data) => {
    setMatches(data.wkMatches);
    setTeams(data.wkTeams);
    setCompetition(
      Object.assign(
        data.wkCompetition,
        competitions.find((c) => c.competitionId === competitionId)
      )
    );
    reset();
  });
}

const CaptureCompetition = ({
  competitions,
  createMatchFromWK,
  competitionId,
}) => {
  const { getAccessTokenSilently } = useAuth0();
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [competition, setCompetition] = useState();

  const { reset, run, isLoading, isSuccess, isIdle } = useAsync();

  useEffect(() => {
    if (
      isIdle &&
      (!competition || competition.competitionId !== competitionId)
    ) {
      setCompetition(null);
      setMatches([]);

      fetchData({
        getAccessTokenSilently,
        run,
        client,
        setMatches,
        setTeams,
        setCompetition,
        reset,
        competitionId,
        competitions,
      });
    }
  }, [
    competition,
    competitionId,
    competitions,
    getAccessTokenSilently,
    isIdle,
    isLoading,
    isSuccess,
    matches.length,
    reset,
    run,
  ]);

  if (!competition || matches.length === 0) {
    return (
      <Container>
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
      </Container>
    );
  }
  return (
    <Container>
      <CaptureCompetitionMatches
        competitions={[competition]}
        matches={matches}
        teams={teams}
        createMatchFromWK={createMatchFromWK}
      />
    </Container>
  );
};

export default CaptureCompetition;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: auto;
  width: 100%;
  font-size: 14px;
  margin-bottom: 20px;
  padding-bottom: 10px;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

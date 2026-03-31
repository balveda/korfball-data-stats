import React, { useEffect, useState } from "react";
import styled from "styled-components";

import useFetch from "../hooks/useFetch";

import PlayersExplorerPanel from "../components/PlayersExplorerPanel";

const PlayersExplorer = () => {
  const { response } = useFetch(`/api/players/allPlayersWithAttacks`);

  const [players, setPlayers] = useState();
  const [competitions, setCompetitions] = useState();
  const [teams, setTeams] = useState();
  const [leagues, setLeagues] = useState();

  useEffect(() => {
    if (response && !players) {
      setCompetitions(response.competitions);
      setTeams(response.teams);
      setLeagues(response.leagues);
      setPlayers(response.allPlayers);
    }
  }, [competitions, players, response]);

  return (
    <Container>
      {leagues && players && (
        <PlayersExplorerPanel
          leagues={leagues}
          teams={teams}
          players={players}
          competitions={competitions}
        />
      )}
    </Container>
  );
};

export default PlayersExplorer;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  padding: 20px 5px 5px 5px;
  height: calc(100vh - 50px);
  min-height: calc(100vh - 50px);
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
  position: relative;
`;

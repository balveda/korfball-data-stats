import React, { useState, useEffect } from "react";
import styled from "styled-components";

import useFetch from "../hooks/useFetch";

import PlayersTable from "./PlayersTable";

const CompetitionPlayers = ({ competitionId, selectedTeamId, teams }) => {
  const [players, setPlayers] = useState();
  const { response } = useFetch(`/api/players/competition/${competitionId}`);

  useEffect(() => {
    if (response && !players) {
      setPlayers(response.players);
    }
  }, [players, response]);

  const displayPlayers = selectedTeamId
    ? players.filter((player) =>
        player.teamId
          ? player.teamId === selectedTeamId
          : player.wkTeamId === selectedTeamId
      )
    : players;

  return (
    <Container>
      {displayPlayers && displayPlayers.length > 0 && (
        <PlayersTable
          players={displayPlayers}
          initialNumberOfPlayers={20}
          showFullStats={true}
          hidePlaylistLinks={true}
          filterWkTeamIds={null}
          teams={teams}
        />
      )}
    </Container>
  );
};

export default CompetitionPlayers;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

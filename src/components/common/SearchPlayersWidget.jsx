import React, { useEffect, useState } from "react";
import styled from "styled-components";

import ListSelector from "./ListSelector";

import useFetch from "../../hooks/useFetch";

const SearchPlayersWidget = ({ handlePlayerChange, width }) => {
  const [uniquePlayers, setUniquePlayers] = useState();
  const [teams, setTeams] = useState();
  const { response } = useFetch("/api/players/allUniquePlayers");
  useEffect(() => {
    if (response && !uniquePlayers) {
      setUniquePlayers(response.allPlayers);
      setTeams(response.teams);
    }
  }, [response, uniquePlayers]);

  return (
    <Container width={width}>
      {uniquePlayers && (
        <ListSelectorWrapper>
          <ListSelector
            items={uniquePlayers}
            itemKey="uniquePlayerId"
            valueKey="playerName"
            width={width}
            placeholder="Search for player"
            onChange={handlePlayerChange}
            teams={teams}
          />
        </ListSelectorWrapper>
      )}
    </Container>
  );
};

export default SearchPlayersWidget;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 20px;
  width: ${(props) => props.width}px;
  margin: 5px;
  font-size: 24px;
`;

const ListSelectorWrapper = styled.div`
  display: flex;
  margin-left: auto;
`;

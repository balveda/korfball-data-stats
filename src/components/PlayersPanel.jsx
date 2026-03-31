import React from "react";
import styled from "styled-components";

import FilterTeams from "./common/FilterTeams";

import { getUpdatedPlayers } from "../utils/playersFunctions";
import PanelRow from "./common/PanelRow";

import MatchPlayersTable from "./MatchPlayersTable";

const PlayersPanel = ({
  players,
  teams,
  actions,
  allActions,
  showHeader,
  linkPlayers,
  showNumberOfPlayers,
}) => {
  const [filterTeamId, setFilterTeamId] = React.useState(null);
  const displayPlayers = getUpdatedPlayers({ players, actions, allActions })
    .filter((player) => {
      return !filterTeamId || filterTeamId === player.teamId;
    })
    .filter((player) => player.totalStats);
  return (
    <Container>
      <FilterRow borderBottom>
        {showHeader && <HeaderText>Players</HeaderText>}
        <FilterTeams
          teams={teams}
          filterTeamId={filterTeamId}
          setFilterTeamId={setFilterTeamId}
        />
      </FilterRow>
      <MatchPlayersTable
        players={displayPlayers}
        teams={teams}
        showNumberOfPlayers={showNumberOfPlayers}
        linkPlayers={linkPlayers}
      />
    </Container>
  );
};

export default PlayersPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
  flex-grow: 1;
`;

const HeaderText = styled.div`
  display: flex;
  margin-right: auto;
  font-size: 22px;
`;

const FilterRow = styled(PanelRow)`
  height: 50px;
  padding: 10px 0;
`;

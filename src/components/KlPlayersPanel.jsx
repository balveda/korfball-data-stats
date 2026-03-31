import React from "react";
import styled from "styled-components";

import FilterTeams from "./common/FilterTeams";

import PanelRow from "./common/PanelRow";

import KlMatchPlayersTable from "./KlMatchPlayersTable";

const KlPlayersPanel = ({
  players,
  teams,
  showHeader,
  linkPlayers,
  showNumberOfPlayers,
}) => {
  const [filterTeamId, setFilterTeamId] = React.useState(null);
  const displayPlayers = players.filter((player) => {
    return !filterTeamId || filterTeamId === player.teamId;
  });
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
      <KlMatchPlayersTable
        players={displayPlayers}
        teams={teams}
        showNumberOfPlayers={showNumberOfPlayers}
        linkPlayers={linkPlayers}
      />
    </Container>
  );
};

export default KlPlayersPanel;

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

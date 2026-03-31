import React from "react";
import styled from "styled-components";

import { useUiState, useDispatchUiState } from "../context/UiContext";

import DivisionPlayers from "./DivisionPlayers";
import DivisionStatsTable from "./DivisionStatsTable";
import DivisionsFilter from "./common/DivisionsFilter";
import CustomScrollContainer from "./common/CustomScrollContainer";

import PanelRow from "./common/PanelRow";
import { DivisionToken } from "./common/Tokens";
import { SET_DIVISIONS_FILTER } from "../context/uiStateTypes";

const DivisionsStats = ({
  basePlayers,
  divisions,
  teams,
  actions,
  allActions,
}) => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const { divisionsFilter } = uiState;
  const division = divisions.find((d) => d.divisionLabel === divisionsFilter);
  const setDivisionsFilter = (divisionLabel) =>
    dispatchUiState({
      type: SET_DIVISIONS_FILTER,
      payload: { divisionLabel },
    });
  return (
    <Container>
      <FilterRow borderBottom>
        <DivisionsFilter
          divisions={divisions}
          teams={teams}
          divisionsFilter={divisionsFilter}
          setDivisionsFilter={setDivisionsFilter}
        />
      </FilterRow>
      <PanelRow borderBottom>
        <DivisionToken
          divisionLabel={division.divisionLabel}
          team={teams.find((t) => t.teamId === division.teamId)}
        />
        <StatusText>{`currently in ${division.label}`}</StatusText>
      </PanelRow>
      <CustomScrollContainer>
        <DivisionPlayers
          basePlayers={basePlayers}
          division={division}
          teams={teams}
          actions={actions}
          allActions={allActions}
        />
        <DivisionStatsTable division={division} teams={teams} />
      </CustomScrollContainer>
    </Container>
  );
};

export default DivisionsStats;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
  height: 100%;
  background-color: ${(props) => props.theme.colours.blackOpacity40};
`;

const StatusText = styled.div`
  display: flex;
  margin-left: auto;
  margin-right: 5px;
  font-size: 12px;
  opacity: 0.9;
  text-transform: uppercase;
`;

const FilterRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
`;

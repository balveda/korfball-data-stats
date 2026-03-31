import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { useUiState } from "../context/UiContext";

import PanelRow from "./common/PanelRow";
import FilterTeams from "./common/FilterTeams";
import ActionDetailsRow from "./common/ActionDetailsRow";

import CustomScrollContainer from "./common/CustomScrollContainer";

const ActionsTable = ({
  teams,
  players,
  actions,
  videoState,
  handleSeekTo,
  match,
}) => {
  const uiState = useUiState();
  const { defaultNumberOfActions, viewPanelTypes } = uiState;
  const filters = viewPanelTypes
    .find((p) => p.type === "actions")
    .viewPanelTypeOptions.filter((filter) => {
      switch (filter) {
        case "goals":
          return actions.reduce((acc, val) => {
            return val.goal ? true : acc;
          }, false);
        case "feed":
          return true;
        case "subs":
          return actions.reduce((acc, val) => {
            return val.actionType === "substitution" ? true : acc;
          }, false);
        case "shots":
          return actions.reduce((acc, val) => {
            return val.shot ? true : acc;
          }, false);
        default:
          return false;
      }
    });
  const [currentFilter, setCurrentFilter] = useState(filters[0]);
  const [filterTeamId, setFilterTeamId] = React.useState(null);

  useEffect(() => {
    if (!filters.includes(currentFilter)) {
      setCurrentFilter(filters[0]);
    }
  }, [currentFilter, filters]);

  const displayActions = [...actions]
    .filter((action) =>
      !match.matchComplete ? action.clockStatus !== "matchNotStarted" : true
    )
    .filter((action) => {
      switch (currentFilter) {
        case "goals":
          return action.goal;
        case "feed":
          return true;
        case "subs":
          return action.actionType === "substitution";
        case "shots":
          return action.shot;
        default:
          return false;
      }
    })
    .filter((action) => {
      return filterTeamId ? action.teamId === filterTeamId : true;
    })
    .slice(-defaultNumberOfActions)
    .sort((a, b) => b.actionIndex - a.actionIndex);
  return (
    <Container>
      <FilterRow borderBottom>
        <FilterTeams
          teams={teams}
          filterTeamId={filterTeamId}
          setFilterTeamId={setFilterTeamId}
          showShortName={true}
        />
        <FilterItemsWrapper>
          {filters.map((filter) => {
            return (
              <FilterItem
                key={filter}
                active={filter === currentFilter}
                onClick={() => setCurrentFilter(filter)}
              >
                {filter}
              </FilterItem>
            );
          })}
        </FilterItemsWrapper>
      </FilterRow>
      <ActionsWrapper>
        <CustomScrollContainer noScroll={false}>
          {displayActions.map((action, index) => {
            return (
              <ActionDetailsRow
                teams={teams}
                players={players}
                action={action}
                videoState={videoState}
                handleSeekTo={handleSeekTo}
                match={match}
                actions={actions}
                key={`actionIndex${action.actionIndex}`}
                accent={index % 2 === 0}
              />
            );
          })}
        </CustomScrollContainer>
      </ActionsWrapper>
    </Container>
  );
};

export default ActionsTable;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  flex-grow: 1;
  width: 100%;
  min-height: 400px;
`;

const FilterRow = styled(PanelRow)`
  flex-wrap: wrap;
  width: 100%;
`;

const FilterItemsWrapper = styled.div`
  display: flex;
  align-items: center;
`;

const FilterItem = styled.div`
  display: flex;
  font-size: 14px;
  user-select: none;
  margin: 0 10px;
  border-bottom: ${(props) =>
    props.active ? `2px solid ${props.theme.colours.whiteOpacity60}` : ""};
  cursor: ${(props) => (props.active ? "default" : "pointer")};
  color: ${(props) =>
    props.active
      ? props.theme.colours.tabHeaderColourActive
      : props.theme.colours.tabHeaderColour};
  &:hover {
    color: ${(props) =>
      props.active
        ? props.theme.colours.tabHeadedColourActive
        : props.theme.colours.tabHeaderColourHover};
    border-bottom: ${(props) =>
      props.active
        ? `2px solid ${props.theme.colours.whiteOpacity60}`
        : `2px solid ${props.theme.colours.whiteOpacity20}`};
  }
`;

const ActionsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  overflow: hidden;
`;

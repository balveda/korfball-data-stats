import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { Edit as EditIcon } from "@styled-icons/material/Edit";
import { Delete as DeleteIcon } from "@styled-icons/material/Delete";

import { useUiState } from "../../context/UiContext";

import IconWrapper from "../../components/common/IconWrapper";
import FilterTeams from "../../components/common/FilterTeams";
import LiveCaptureActionDetails from "./LiveCaptureActionDetails";

import CustomScrollContainer from "../../components/common/CustomScrollContainer";

const LiveCaptureActions = ({
  teams,
  players,
  actions,
  videoState,
  handleSeekTo,
  match,
  setEditAction,
  editableActionTypes,
  handleDeleteAction,
}) => {
  const uiState = useUiState();
  const { viewPanelTypes } = uiState;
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
    .sort((a, b) => b.actionIndex - a.actionIndex);

  const lastAction = actions.length ? actions[actions.length - 1] : null;

  const showEditLastAction = editableActionTypes.includes(
    lastAction?.actionType
  );
  const showDeleteLastAction = lastAction;

  return (
    <Container>
      <HeaderRow borderBottom>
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
        <ControlsSection>
          {showEditLastAction && (
            <MetaButton active={true} onClick={() => setEditAction(lastAction)}>
              <IconWrapper size={22} clickable>
                <EditIcon />
              </IconWrapper>
              <ButtonText>Edit last action</ButtonText>
            </MetaButton>
          )}
          {showDeleteLastAction && (
            <MetaButton
              active={true}
              onClick={() => handleDeleteAction(lastAction)}
            >
              <IconWrapper size={22} clickable>
                <DeleteIcon />
              </IconWrapper>
              <ButtonText>Delete last action</ButtonText>
            </MetaButton>
          )}
        </ControlsSection>
      </HeaderRow>
      <ActionsWrapper>
        <CustomScrollContainer noScroll={false}>
          {displayActions.map((action, index) => {
            return (
              <LiveCaptureActionDetails
                teams={teams}
                players={players}
                action={action}
                videoState={videoState}
                handleSeekTo={handleSeekTo}
                match={match}
                actions={actions}
                key={`actionIndex${action.actionIndex}`}
                accent={index % 2 === 0}
                setEditAction={setEditAction}
                editableActionTypes={editableActionTypes}
              />
            );
          })}
        </CustomScrollContainer>
      </ActionsWrapper>
    </Container>
  );
};

export default LiveCaptureActions;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  flex-grow: 1;
  width: 100%;
  min-height: 400px;
`;

const HeaderRow = styled.div`
  display: flex;
  flex-direction: column-reverse;
  width: 100%;
  justify-content: center;
  border-bottom: ${(props) =>
    `1px solid ${props.theme.colours.whiteOpacity20}`};
  padding-bottom: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
    padding-bottom: 0;
  }
`;

const ControlsSection = styled.div`
  display: flex;
  justify-content: center;
  padding-top: 5px;
  padding-bottom: 5px;
  width: 100%;
  @media (${(props) => props.theme.device.tablet}) {
    width: auto;
    margin-left: auto;
  }
`;

const FilterItemsWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 10px;
  padding-top: 5px;
  width: 100%;
  @media (${(props) => props.theme.device.tablet}) {
    padding-bottom: 0;
    padding-top: 0;
    width: auto;
  }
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

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid transparent;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  }
  opacity: ${(props) => (props.active ? 1 : 0.5)};
  &:active {
    transform: translateY(2px);
  }
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  margin-right: 5px;
  padding: 5px;
  width: 100%;
  justify-content: center;
  @media (${(props) => props.theme.device.tablet}) {
    width: auto;
  }
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

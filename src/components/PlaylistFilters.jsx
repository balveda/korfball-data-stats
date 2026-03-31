import React from "react";
import styled from "styled-components";
import Switch from "react-switch";

import PanelRow from "./common/PanelRow";

import DivisionsFilter from "./common/DivisionsFilter";
import FilterTeams from "./common/FilterTeams";
import NumberOfShotsRange from "./common/NumberOfShotsRange";

const PlaylistFilters = ({
  playlistObject,
  playlistFilters,
  handleDispatchPlaylistObject,
  teams,
  maxShots,
  match,
}) => {
  const showTeamsFilter = playlistFilters.find(
    (f) => f.filterType === "teamsFilter"
  );
  const showDivisionsFilter = playlistFilters.find(
    (f) => f.filterType === "divisionsFilter"
  );

  const showNumberOfShotsRange =
    playlistFilters.find((f) => f.filterType === "numberOfShots") &&
    maxShots > 0;

  const handleSetTeamsFilter = (teamId) => {
    const teamRole = teamId === match.homeTeamId ? "home" : "away";
    handleDispatchPlaylistObject({
      type: showTeamsFilter.command,
      payload: { value: teamRole },
    });
  };
  return (
    <Container>
      {showTeamsFilter && (
        <PanelRow>
          <FilterTeams
            teams={teams}
            teamsFilter={playlistObject.teamsFilter}
            setFilterTeamId={handleSetTeamsFilter}
          />
        </PanelRow>
      )}
      {showDivisionsFilter && (
        <PanelRow>
          <DivisionsFilter
            teams={teams}
            divisionsFilter={playlistObject.divisionsFilter}
            setDivisionsFilter={(divisionLabel) =>
              handleDispatchPlaylistObject({
                type: showDivisionsFilter.command,
                payload: { value: divisionLabel },
              })
            }
          />
        </PanelRow>
      )}
      {playlistFilters
        .filter((f) => f.filterFormat === "switch")
        .map((playlistFilter) => {
          const { filterType, description } = playlistFilter;
          return (
            <PanelRow key={filterType}>
              {description && (
                <DescriptionText>{`${description}:`}</DescriptionText>
              )}
              <ToggleSwitch
                height={12}
                width={20}
                checkedIcon={false}
                onChange={() =>
                  handleDispatchPlaylistObject({
                    type: playlistFilter.command,
                    payload: {
                      value: !playlistObject[filterType],
                    },
                  })
                }
                checked={playlistObject[filterType]}
              />
            </PanelRow>
          );
        })}
      {playlistFilters
        .filter((f) => f.filterFormat === "outlineButtonGroup")
        .map((playlistFilter) => {
          const { filterType, options, command, description } = playlistFilter;
          return (
            <WrapRow key={filterType}>
              {description && (
                <DescriptionText>{`${description}:`}</DescriptionText>
              )}
              {options.map((option) => {
                const { label, value } = option;
                const active = playlistObject[filterType].includes(value);
                return (
                  <OutlineButton
                    key={`outline-labels-${label}`}
                    active={active}
                    onClick={() =>
                      handleDispatchPlaylistObject({
                        type: command,
                        payload: {
                          value: value,
                        },
                      })
                    }
                  >
                    <OutlineText active={active}>{label}</OutlineText>
                  </OutlineButton>
                );
              })}
            </WrapRow>
          );
        })}
      {(playlistObject.playlistType !== "players" ||
        playlistObject.includeStatTypes.includes("shots")) &&
        playlistFilters
          .filter((f) => f.filterFormat === "buttonGroup")
          .map((playlistFilter) => {
            const { filterType, options, command, description } =
              playlistFilter;
            return (
              <PanelRow key={filterType}>
                {description && (
                  <DescriptionText>{`${description}:`}</DescriptionText>
                )}
                {options.map((option) => {
                  const { label, value } = option;
                  const active = playlistObject[filterType].includes(value);
                  return (
                    <TextButton
                      key={`labels-${label}`}
                      active={active}
                      onClick={() =>
                        handleDispatchPlaylistObject({
                          type: command,
                          payload: {
                            value: value,
                          },
                        })
                      }
                    >
                      <ButtonText active={active}>{label}</ButtonText>
                    </TextButton>
                  );
                })}
              </PanelRow>
            );
          })}
      {showNumberOfShotsRange && (
        <NumberOfShotsRange
          playlistObject={playlistObject}
          handleDispatchPlaylistObject={handleDispatchPlaylistObject}
          maxShots={maxShots}
        />
      )}
    </Container>
  );
};

export default PlaylistFilters;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: 16px;
`;

const TextButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  &:active {
    transform: translateY(2px);
  }
  cursor: pointer;
  margin-right: 5px;
  opacity: ${(props) => (props.active ? 1 : 0.5)};
`;

const OutlineButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 5px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity60};
  &:hover {
    opacity: ${(props) => (props.active ? 1 : 0.7)};
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    transform: translateY(2px);
  }
  cursor: pointer;
  margin: 5px;
  border-radius: 5px;
  opacity: ${(props) => (props.active ? 1 : 0.5)};
`;

const OutlineText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  white-space: nowrap;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  border-bottom: ${(props) =>
    props.active
      ? `1px solid ${props.theme.colours.white}`
      : "1px solid transparent"};
  &:hover {
    border-bottom: ${(props) =>
      !props.active
        ? `1px solid ${props.theme.colours.white}`
        : "1px solid transparent"};
  }
`;

const DescriptionText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  opacity: 0.8;
`;

const ToggleSwitch = styled(Switch)`
  margin-top: 3px;
`;

const WrapRow = styled(PanelRow)`
  flex-wrap: wrap;
`;

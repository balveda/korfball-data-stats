import React, { useState } from "react";
import styled from "styled-components";

import { FilterList as FilterIcon } from "@styled-icons/material/FilterList";
import { ExpandMore as SortUpIcon } from "@styled-icons/material/ExpandMore";
import { ExpandLess as SortDownIcon } from "@styled-icons/material/ExpandLess";

import SpriteIcon from "../common/SpriteIcon";
import { SET_FILTER_TEAMID } from "hooks/commentary/commentaryActionsTypes";

import { useUiState } from "../../context/UiContext";

import { formatPlayerPitchTime } from "utils/formatText";

const CommentaryPlayersList = ({
  players,
  teams,
  commentaryActionsFilter,
  dispatchCommentaryActionsFilter,
  wkData,
  commentaryData,
  handleShowPlayer,
  showTeamColours,
  actions,
  showFilter = true,
}) => {
  const { competitionId, matchId } = wkData.match;
  const { showTeamLogos } = commentaryData;
  const [playersFilters, setPlayersFilters] = useState([
    { filterId: "live", text: "Live match", active: true },
    { filterId: "competition", text: "Competition", active: false },
    { filterId: "career", text: "Career", active: false },
    { filterId: "all", text: "All", active: false },
  ]);
  const [sortObject, setSortObject] = React.useState({
    sortField: "numberOfGoals",
    sortDirection: "down",
  });

  const handleSortClicked = (sortFieldClicked) => {
    setSortObject({
      sortField: sortFieldClicked,
      sortDirection:
        sortFieldClicked === sortObject.sortField
          ? sortObject.sortDirection === "up"
            ? "down"
            : "up"
          : sortObject.sortDirection,
    });
  };
  const currentPlayerFilterId = playersFilters.reduce((acc, val) => {
    return val.active && !acc ? val.filterId : acc;
  }, null);

  const uiState = useUiState();
  const styleObject = uiState.commentaryStyles[0];
  const { filterTeamId } = commentaryActionsFilter;
  const handleFilterTeamIdClick = (teamId) => {
    dispatchCommentaryActionsFilter({
      type: SET_FILTER_TEAMID,
      payload: { filterTeamId: filterTeamId === teamId ? null : teamId },
    });
  };
  const handleClickPlayerFilter = (filterId) => {
    setPlayersFilters((state) => [
      ...state.map((s) => {
        if (s.filterId === filterId) {
          s.active = true;
        } else {
          s.active = false;
        }
        return s;
      }),
    ]);
  };

  let filteredPlayers = [];

  if (showFilter) {
    switch (currentPlayerFilterId) {
      case "live": {
        filteredPlayers = [...players].map((p) => {
          p.numberOfGoals = p.goals;
          p.timeOnPitch = p.currentTimeOnPitch;
          return p;
        });
        break;
      }
      case "competition": {
        filteredPlayers = [...players].map((player) => {
          const wkDataPlayer = wkData.players.find(
            (p) => p.playerId === player.playerId
          );
          const currentCompetitionStats = wkDataPlayer.matchesStats.filter(
            (s) =>
              s.competitionId === competitionId &&
              s.matchId !== matchId &&
              s.timeOnPitch > 0
          );
          player.numberOfGoals =
            currentCompetitionStats.reduce((acc, val) => {
              return val.goals + acc;
            }, 0) + player.goals;
          player.numberOfMatches = currentCompetitionStats.length + 1;
          player.timeOnPitch =
            currentCompetitionStats.reduce((acc, val) => {
              return val.timeOnPitch ? acc + val.timeOnPitch : acc;
            }, 0) + player.currentTimeOnPitch;
          return player;
        });
        break;
      }
      case "career":
        {
          filteredPlayers = [...players].map((player) => {
            const wkDataPlayer = wkData.players.find(
              (p) => p.playerId === player.playerId
            );
            const allPlayerStats = wkDataPlayer.matchesStats.filter(
              (s) => s.matchId !== matchId && s.teamId === player.teamId
            );
            player.numberOfGoals =
              allPlayerStats.reduce((acc, val) => {
                return val.goals + acc;
              }, 0) + player.goals;
            player.numberOfMatches = allPlayerStats.length + 1;
            player.timeOnPitch =
              allPlayerStats.reduce((acc, val) => {
                return val.timeOnPitch ? acc + val.timeOnPitch : acc;
              }, 0) + player.currentTimeOnPitch;
            return player;
          });
        }
        break;
      case "all": {
        filteredPlayers = [...players].map((player) => {
          const wkDataPlayer = wkData.players.find(
            (p) => p.playerId === player.playerId
          );
          const allPlayerStats = wkDataPlayer.matchesStats.filter(
            (s) => s.matchId !== matchId
          );
          player.numberOfGoals =
            allPlayerStats.reduce((acc, val) => {
              return val.goals + acc;
            }, 0) + player.goals;
          player.numberOfMatches = allPlayerStats.length + 1;
          player.timeOnPitch =
            allPlayerStats.reduce((acc, val) => {
              return val.timeOnPitch ? acc + val.timeOnPitch : acc;
            }, 0) + player.currentTimeOnPitch;
          return player;
        });
        break;
      }
    }
  } else {
    filteredPlayers = [...players].map((p) => {
      p.numberOfGoals = p.goals;
      p.timeOnPitch = p.currentTimeOnPitch;
      return p;
    });
  }
  const validAction = actions.filter((a) => a.type).length
    ? [actions.length - 1]
    : null;

  const { sortField, sortDirection } = sortObject;
  return (
    <Container>
      {showFilter && (
        <>
          <TeamsFilterSection>
            <FilterIcon height={18} />
            {playersFilters.map((filter) => {
              return (
                <MetaButton
                  key={filter.filterId}
                  onClick={() => handleClickPlayerFilter(filter.filterId)}
                  active={currentPlayerFilterId === filter.filterId}
                >
                  <TeamName>{filter.text}</TeamName>
                </MetaButton>
              );
            })}
          </TeamsFilterSection>
          <PlayersFilterSection>
            <FilterIcon height={18} />
            {teams.map((team) => {
              return (
                <MetaButton
                  key={team.teamId}
                  onClick={() => handleFilterTeamIdClick(team.teamId)}
                  active={!filterTeamId || filterTeamId === team.teamId}
                  backgroundColour={team[styleObject.teamBackground]}
                  textColour={team[styleObject.teamText]}
                >
                  <SpriteIcon item={team} height={14} />
                  <TeamName>{team.teamName}</TeamName>
                </MetaButton>
              );
            })}
          </PlayersFilterSection>
        </>
      )}
      <TopRow>
        {currentPlayerFilterId !== "live" && (
          <>
            <NumberOfMatchesDiv
              onClick={() => handleSortClicked("numberOfMatches")}
            >
              M
            </NumberOfMatchesDiv>
            <SortIconWrapper
              size={22}
              onClick={() => handleSortClicked("numberOfMatches")}
            >
              {sortField === "numberOfMatches" && sortDirection === "down" && (
                <SortUpIcon />
              )}
              {sortField === "numberOfMatches" && sortDirection === "up" && (
                <SortDownIcon />
              )}
            </SortIconWrapper>
          </>
        )}
        <GoalsDiv onClick={() => handleSortClicked("goals")}>G</GoalsDiv>
        <SortIconWrapper size={22} onClick={() => handleSortClicked("goals")}>
          {sortField === "goals" && sortDirection === "down" && <SortUpIcon />}
          {sortField === "goals" && sortDirection === "up" && <SortDownIcon />}
        </SortIconWrapper>
        <TimeDiv onClick={() => handleSortClicked("timeOnPitch")}>
          MM:SS
        </TimeDiv>
        <SortIconWrapper
          size={22}
          onClick={() => handleSortClicked("timeOnPitch")}
        >
          {sortField === "timeOnPitch" && sortDirection === "down" && (
            <SortUpIcon />
          )}
          {sortField === "timeOnPitch" && sortDirection === "up" && (
            <SortDownIcon />
          )}
        </SortIconWrapper>
      </TopRow>
      {filteredPlayers
        .filter((player) => {
          if (filterTeamId) {
            return player.teamId === filterTeamId;
          } else {
            return true;
          }
        })
        .filter((p) => {
          return (!validAction && p.onPitchEitherDivision) || p.timeOnPitch;
        })
        .sort((a, b) =>
          sortDirection === "up"
            ? a[sortField] > b[sortField]
              ? 1
              : -1
            : a[sortField] > b[sortField]
            ? -1
            : 1
        )
        .map((player, index) => {
          const team = teams.find((t) => t.teamId === player.teamId);
          return (
            <Row
              accent={index % 2 === 0}
              key={player.playerId}
              onClick={() => handleShowPlayer({ playerId: player.playerId })}
              clickable
            >
              {showTeamLogos && <SpriteIcon item={team} height={16} />}
              <ShirtNumber
                backgroundColour={
                  showTeamColours
                    ? team[styleObject.shirtNumberBackground]
                    : null
                }
                textColour={
                  showTeamColours ? team[styleObject.shirtNumberText] : null
                }
              >
                {player.shirtInteger}
              </ShirtNumber>
              <PlayerName>{player.playerName}</PlayerName>
              {currentPlayerFilterId !== "live" && (
                <>
                  <NumberOfMatchesDiv>{`${player.numberOfMatches}`}</NumberOfMatchesDiv>
                  <FillerDiv />
                </>
              )}
              <GoalsDiv>{`${player.numberOfGoals}`}</GoalsDiv>
              <FillerDiv />
              <TimeDiv>{formatPlayerPitchTime(player.timeOnPitch)}</TimeDiv>
            </Row>
          );
        })}
    </Container>
  );
};

export default CommentaryPlayersList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: 24px;
  background-color: ${(props) => props.theme.colours.buttonBackground};
  margin-top: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const FillerDiv = styled.div`
  display: none;
  width: 30px;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const ShirtNumber = styled.div`
  display: flex;
  justify-content: center;
  margin: 0 5px;
  justify-content: center;
  background-color: ${(props) => props.backgroundColour};
  color: ${(props) => props.textColour};
  padding: 0 8px;
  border-radius: 3px;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  padding: 10px;
  padding-right: 20px;
  cursor: pointer;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
`;

const TopRow = styled.div`
  display: flex;
  justify-content: flex-end;
  width: 100%;
  font-size: 18px;
  padding: 10px 20px 10px 0;
  cursor: pointer;
  @media (${(props) => props.theme.device.tablet}) {
    padding: 10px 0;
  }
`;

const NumberOfMatchesDiv = styled.div`
  display: flex;
  align-items: center;
  padding-right: 5px;
`;

const PlayerName = styled.div`
  display: flex;
  align-items: center;
  margin-right: auto;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
`;

const TeamName = styled.div`
  margin-left: 5px;
  padding: 5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
`;

const GoalsDiv = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
  width: 35px;
  justify-content: right;
  @media (${(props) => props.theme.device.tablet}) {
    width: 55px;
  }
`;

const TimeDiv = styled.div`
  display: none;
  align-items: center;
  height: 100%;
  width: 50px;
  font-size: 16px;
  justify-content: flex-end;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const TeamsFilterSection = styled.div`
  display: flex;
  margin: 0 0;
  padding: 3px 0;
  align-items: center;
  @media (${(props) => props.theme.device.tablet}) {
    margin: 0 20px;
  }
`;

const PlayersFilterSection = styled.div`
  display: flex;
  margin: 0 0;
  padding: 3px 0;
  align-items: center;
  @media (${(props) => props.theme.device.tablet}) {
    margin: 0 20px;
  }
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  padding: 0 3px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : `1px solid ${props.theme.commentary.colours.buttonBorderInactive}`};
  user-select: none;
`;

const SortIconWrapper = styled.svg`
  display: none;
  flex-direction: row;
  width: 24px;
  height: 24px;
  padding: 2px;
  cursor: pointer;
  align-items: center;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import IconWrapper from "./common/IconWrapper";
import SpriteIcon from "./common/SpriteIcon";
import { TeamToken } from "./common/Tokens";

import useFetch from "hooks/useFetch";

import { labelFormats } from "utils/formatText";
import CustomIcon from "./common/CustomIcon";
import KlDivisionsRangeFilter from "./KlDivisionsRangeFilter";

const sortObjects = [
  {
    sortId: "goals",
    label: "goals",
    sortType: "attack",
    key: "goals",
    iconType: null,
  },
  {
    sortId: "shotGoalRatio",
    label: "shot %",
    sortType: "attack",
    key: "shotGoalRatio",
    iconType: null,
  },
  {
    sortId: "attackSuccess",
    label: "attack success",
    sortType: "attack",
    key: "attackSuccess",
    iconType: null,
  },
  {
    sortId: "numberOfAttacks",
    label: "attacks",
    sortType: "attack",
    key: "numberOfAttacks",
    iconType: null,
  },
  {
    sortId: "goalsAgainst",
    label: "goals conceded",
    sortType: "defence",
    key: "goals",
    iconType: null,
  },
  {
    sortId: "shotGoalRatioAgainst",
    label: "shot % against",
    sortType: "defence",
    key: "shotGoalRatio",
    iconType: null,
  },
  {
    sortId: "defenceSuccess",
    label: "defence success",
    sortType: "defence",
    key: "attackSuccess",
    minusOne: true,
    iconType: null,
  },
  {
    sortId: "numberOfDefences",
    label: "defences",
    sortType: "defence",
    key: "numberOfAttacks",
    iconType: null,
  },
];

const KlDivisionsList = ({ competitionId, selectedTeamId }) => {
  const [numberOfDivisionsToShow, setNumberOfDivisionsToShow] = useState(5);
  const handleShowMoreDivisions = () => {
    setNumberOfDivisionsToShow(numberOfDivisionsToShow + 10);
  };
  const [divisions, setDivisions] = useState();
  const [players, setPlayers] = useState();
  const [teams, setTeams] = useState();
  const [sortDirection, setSortDirection] = useState("up");
  const [sortType, setSortType] = useState("attack");
  const [currentSortObject, setCurrentSortObject] = useState(sortObjects[0]);
  const [filterNumberOfAttacks, setFilterNumberOfAttacks] = useState(50);
  const apiUrl = `/api/kl-data/kl-competition-divisions/${competitionId}`;
  const { response } = useFetch(apiUrl);

  useEffect(() => {
    if (response && !divisions) {
      setDivisions(
        response.divisions.map((division) => {
          division.attack = division.competitionsStats.find(
            (d) => d.competitionId === competitionId
          ).attack;
          division.defence = division.competitionsStats.find(
            (d) => d.competitionId === competitionId
          ).defence;
          return division;
        })
      );
      setPlayers(response.players);
      setTeams(response.teams);
    }
  }, [competitionId, divisions, response]);

  const displayDivisions = divisions
    ? selectedTeamId
      ? divisions.filter((d) => d.teamId === selectedTeamId)
      : divisions
    : [];

  const sortFunction = (a, b) => {
    const { key, sortId } = currentSortObject;
    switch (sortType) {
      case "attack": {
        return b.attack[key] > a.attack[key]
          ? sortDirection === "up"
            ? 1
            : -1
          : sortDirection === "up"
          ? -1
          : 1;
      }
      case "defence": {
        if (sortId === "defenceSuccess") {
          return b.defence[key] > a.defence[key]
            ? sortDirection === "up"
              ? -1
              : 1
            : sortDirection === "up"
            ? 1
            : -1;
        } else {
          return b.defence[key] > a.defence[key]
            ? sortDirection === "up"
              ? 1
              : -1
            : sortDirection === "up"
            ? -1
            : 1;
        }
      }
    }

    return 1;
  };

  const handleSetSortType = (newSortType) => {
    if (sortType !== newSortType) {
      setSortType(newSortType);
      setCurrentSortObject(sortObjects.find((o) => o.sortType === newSortType));
    }
  };

  return (
    <Container>
      <SortSection>
        <FilterButtons>
          <CustomIcon iconType="filterIcon" size={12} />
          <MetaButton
            onClick={() => handleSetSortType("attack")}
            active={sortType === "attack"}
          >
            <ButtonText>Attack</ButtonText>
          </MetaButton>
          <MetaButton
            onClick={() => handleSetSortType("defence")}
            active={sortType === "defence"}
          >
            <ButtonText>Defence</ButtonText>
          </MetaButton>
        </FilterButtons>
        <SortButtons>
          {" "}
          <CustomIcon iconType="sortIcon" size={12} />
          <MetaButton
            onClick={() => setSortDirection("up")}
            active={sortDirection === "up"}
          >
            <CustomIcon iconType="upIcon" size={20} />
          </MetaButton>
          <MetaButton
            onClick={() => setSortDirection("down")}
            active={sortDirection === "down"}
          >
            <CustomIcon iconType="downIcon" size={20} />
          </MetaButton>
          {sortObjects
            .filter((s) => s.sortType === sortType)
            .map((sortObject) => {
              return (
                <MetaButton
                  key={sortObject.sortId}
                  onClick={() => setCurrentSortObject(sortObject)}
                  active={currentSortObject.sortId === sortObject.sortId}
                >
                  {sortObject.iconType && (
                    <CustomIcon iconType={sortObject.iconType} size={20} />
                  )}
                  <ButtonText>{sortObject.label}</ButtonText>
                </MetaButton>
              );
            })}
        </SortButtons>
        <MinAttacksRangeWrapper>
          <KlDivisionsRangeFilter
            filterNumberOfAttacks={filterNumberOfAttacks}
            setFilterNumberOfAttacks={setFilterNumberOfAttacks}
          />
        </MinAttacksRangeWrapper>
      </SortSection>
      {displayDivisions &&
        displayDivisions
          .filter((d) => d.attack.numberOfAttacks > filterNumberOfAttacks)
          .sort(sortFunction)
          .slice(0, numberOfDivisionsToShow)
          .map((division) => {
            const divisionPlayers = division.divisionId
              .slice(1, -1)
              .split("-")
              .map((p) => parseInt(p))
              .map((playerId) => {
                const player = players.find((p) => p.playerId === playerId);
                if (!player) console.error(playerId, division.divisionId);
                Object.assign(
                  player,
                  division.players.find((p) => p.playerId === playerId)
                );
                return player;
              })
              .sort((a, b) =>
                a.playerGender > b.playerGender
                  ? 1
                  : b.playerGender > a.playerGender
                  ? -1
                  : 0
              );
            const team = teams.find((t) => t.teamId === division.teamId);
            const displayPlayers = [
              divisionPlayers[0],
              divisionPlayers[2],
              divisionPlayers[1],
              divisionPlayers[3],
            ];

            return (
              <Table key={division.divisionId}>
                <DivisionHeader>
                  <TeamToken team={team} />
                  <StatsWrapper>
                    {[
                      currentSortObject,
                      ...sortObjects.filter(
                        (o) => o.sortId !== currentSortObject.sortId
                      ),
                    ]
                      .filter((o) => o.sortType === sortType)
                      .map((sortObject) => {
                        const { sortId, label, key } = sortObject;
                        let statValue;
                        switch (sortType) {
                          case "attack": {
                            switch (sortId) {
                              case "numberOfAttacks":
                              case "goals": {
                                statValue = division.attack[key];
                                break;
                              }
                              case "attackSuccess":
                              case "shotGoalRatio": {
                                statValue = labelFormats.percentage0(
                                  division.attack[key]
                                );
                                break;
                              }
                            }
                            break;
                          }
                          case "defence": {
                            switch (sortId) {
                              case "numberOfDefences":
                              case "goalsAgainst": {
                                statValue = division.defence[key];
                                break;
                              }
                              case "defenceSuccess": {
                                statValue = labelFormats.percentage0(
                                  1 - division.defence[key]
                                );
                                break;
                              }
                              case "shotGoalRatioAgainst": {
                                statValue = labelFormats.percentage0(
                                  division.defence[key]
                                );
                                break;
                              }
                            }
                            break;
                          }
                        }
                        return (
                          <StatWrapper
                            key={sortId}
                            active={currentSortObject.sortId === sortId}
                          >
                            <StatLabel>{label}</StatLabel>
                            <StatValue>{statValue}</StatValue>
                          </StatWrapper>
                        );
                      })}
                    <StatWrapper>
                      <StatLabel>matches</StatLabel>
                      <StatValue>{division.matchesStats.length}</StatValue>
                    </StatWrapper>
                  </StatsWrapper>
                </DivisionHeader>
                <PlayersWrapper>
                  {displayPlayers.map((player) => {
                    return (
                      <Player key={player.playerId}>
                        <SpriteIcon item={team} width={20} height={20} />
                        <PlayerName>{player.playerName}</PlayerName>
                        {["goals", "shotGoalRatio"].includes(
                          currentSortObject.sortId
                        ) && (
                          <PlayerStatWrapper>
                            <PlayerStatValue
                              active={currentSortObject.sortId === "goals"}
                            >
                              {player.goals}
                            </PlayerStatValue>
                            <PlayerStatValue
                              active={
                                currentSortObject.sortId === "shotGoalRatio"
                              }
                            >
                              {labelFormats.percentage0(player.shotGoalRatio)}
                            </PlayerStatValue>
                          </PlayerStatWrapper>
                        )}
                      </Player>
                    );
                  })}
                </PlayersWrapper>
              </Table>
            );
          })}
      {displayDivisions &&
        numberOfDivisionsToShow < displayDivisions.length && (
          <TeamRow>
            <ShowMoreWrapper onClick={() => handleShowMoreDivisions()}>
              <ShowMoreText>show more</ShowMoreText>
              <IconWrapper size={22}>
                <MoreIcon />
              </IconWrapper>
            </ShowMoreWrapper>
          </TeamRow>
        )}
    </Container>
  );
};

export default KlDivisionsList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0 10px;
`;

const ShowMoreWrapper = styled.div`
  display: flex;
  align-items: center;
  padding: 5px;
  min-height: 40px;
  margin: 0 auto;
  justify-content: center;
  cursor: pointer;
`;

const StatsWrapper = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const StatWrapper = styled.div`
  display: flex;
  align-items: center;
  margin-right: auto;
  margin-right: 3px;
  font-size: 12px;
  margin-left: 5px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  &:not(:first-child) {
    display: none;
  }
  @media (${(props) => props.theme.device.tablet}) {
    &:not(:first-child) {
      display: flex;
    }
  }
`;

const PlayerStatWrapper = styled.div`
  display: flex;
  align-items: center;
  margin-right: auto;
  margin-right: 3px;
  font-size: 12px;
  margin-left: 5px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
`;

const StatLabel = styled.div`
  display: flex;
  padding: 3px;
`;

const StatValue = styled.div`
  display: flex;
  padding: 0 3px;
  border-radius: 3px;
  background-color: ${(props) => props.theme.colours.mainColour};
  color: ${(props) => props.theme.colours.mainBackground};
`;

const PlayerStatValue = styled.div`
  display: flex;
  padding: 0 3px;
  border-radius: 3px;
  margin: 0 3px;
  background-color: ${(props) =>
    props.active
      ? props.theme.colours.mainColour
      : props.theme.colours.mainBackground};
  color: ${(props) =>
    props.active
      ? props.theme.colours.mainBackground
      : props.theme.colours.mainColour};
`;

const ShowMoreText = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
`;

const Player = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  padding: 10px;
  @media (${(props) => props.theme.device.tablet}) {
    width: 50%;
  }
`;

const PlayerName = styled.div`
  display: flex;
  margin-left: 8px;
`;

const Table = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto 5px auto;
  width: 100%;
`;

const MinAttacksRangeWrapper = styled.div`
  display: flex;
  align-items: center;
  margin: 0 10px;
  width: 80%;
  justify-content: center;
  @media (${(props) => props.theme.device.tablet}) {
    width: 300px;
  }
`;

const DivisionHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  color: white;
  background-color: ${(props) => props.theme.colours.navbarBackground};
  padding: 5px;
  border-radius: 0;
`;

const PlayersWrapper = styled.div`
  display: flex;
  align-items: center;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  min-height: 40px;
  flex-wrap: wrap;
  flex-direction: column;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const TeamRow = styled.div`
  display: flex;
  align-items: center;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  min-height: 40px;
`;

const SortSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  align-items: center;
  justify-content: center;
  margin-bottom: 15px;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
    justify-content: flex-start;
  }
`;

const FilterButtons = styled.div`
  display: flex;
  align-items: center;
  margin: 5px;
`;

const SortButtons = styled.div`
  display: flex;
  align-items: center;
  margin: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    margin-right: auto;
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
    transform: ${(props) => (props.active ? null : "translateY(2px)")};
  }
  cursor: ${(props) => (props.active ? "default" : "pointer")};
  border-radius: 4px;
  margin: 2px;
  padding: 2px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : "1px solid transparent"};
  user-select: none;
  text-wrap: nowrap;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin: 0 2px;
  font-size: 12px;
`;

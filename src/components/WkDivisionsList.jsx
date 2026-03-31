import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import IconWrapper from "./common/IconWrapper";
import SpriteIcon from "./common/SpriteIcon";

import useFetch from "hooks/useFetch";

import { formatPlayerPitchTime } from "utils/formatText";
import CustomIcon from "./common/CustomIcon";

const sortObjects = [
  {
    sortId: "matches",
    label: "matches",
    sortType: "attack",
    key: "matches",
    format: (d) => d,
    iconType: null,
  },
  {
    sortId: "goals",
    label: "goals",
    sortType: "attack",
    key: "goals",
    format: (d) => d,
    iconType: null,
  },
  {
    sortId: "goalsAgainst",
    label: "goals conceded",
    sortType: "defence",
    key: "goalsAgainst",
    format: (d) => d,
    iconType: null,
  },

  {
    sortId: "timeOnPitch",
    label: "match time",
    sortType: "attack",
    key: "timeOnPitch",
    format: (d) => formatPlayerPitchTime(d),
    iconType: null,
  },
  //   {
  //     sortId: "timeInAttack",
  //     label: "time in attack",
  //     sortType: "attack",
  //     key: "timeInAttack",
  //     format: (d) => formatPlayerPitchTime(d),
  //     iconType: null,
  //   },
  //   {
  //     sortId: "timeInDefence",
  //     label: "time in defence",
  //     sortType: "defence",
  //     key: "timeInDefence",
  //     format: (d) => formatPlayerPitchTime(d),
  //     iconType: null,
  //   },
];

const WkDivisionsList = ({ team }) => {
  const [numberOfDivisionsToShow, setNumberOfDivisionsToShow] = useState(5);
  const handleShowMoreDivisions = () => {
    setNumberOfDivisionsToShow(numberOfDivisionsToShow + 10);
  };
  const { teamId } = team;
  const [divisions, setDivisions] = useState();
  const [players, setPlayers] = useState();
  const [currentSortObject, setCurrentSortObject] = useState(sortObjects[0]);
  const apiUrl = `/api/get-wk-data/get-team-divisions/${teamId}`;
  const { response } = useFetch(apiUrl);

  useEffect(() => {
    if (response && !divisions) {
      setDivisions(
        response.divisions.map((division) => {
          Object.assign(division, division.divisionStats);
          division.timeInDefence = division.timeOnPitch - division.timeInAttack;
          return division;
        })
      );
      setPlayers(response.players);
    }
  }, [divisions, response]);

  const sortFunction = (a, b) => {
    const { key } = currentSortObject;
    return b[key] > a[key] ? 1 : -1;
  };

  return (
    <Container>
      <SortSection>
        <SortButtons>
          <CustomIcon iconType="sortIcon" size={12} />
          {sortObjects.map((sortObject) => {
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
      </SortSection>
      {divisions &&
        divisions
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
                  division.playerIds.find((p) => p.playerId === playerId)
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
            const displayPlayers = [
              divisionPlayers[0],
              divisionPlayers[2],
              divisionPlayers[1],
              divisionPlayers[3],
            ];

            return (
              <Table key={division.divisionId}>
                <DivisionHeader>
                  {[
                    currentSortObject,
                    ...sortObjects.filter(
                      (o) => o.sortId !== currentSortObject.sortId
                    ),
                  ].map((sortObject) => {
                    const { sortId, label, key, format } = sortObject;
                    const statValue = format(division[key]);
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
                </DivisionHeader>
                <PlayersWrapper>
                  {displayPlayers.map((player) => {
                    return (
                      <Player key={player.playerId}>
                        <SpriteIcon item={team} width={20} height={20} />
                        <PlayerName href={`/wkPlayer/${player.playerUrl}`}>
                          {player.playerName}
                        </PlayerName>
                      </Player>
                    );
                  })}
                </PlayersWrapper>
              </Table>
            );
          })}
      {divisions && numberOfDivisionsToShow < divisions.length && (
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

export default WkDivisionsList;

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

const PlayerName = styled.a`
  display: flex;
  margin-left: 8px;
  text-decoration: none;
  color: ${(props) => props.theme.colours.mainColour};
`;

const Table = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto 5px auto;
  width: 100%;
`;

const DivisionHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;

  justify-content: space-between;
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
  justify-content: center;
  margin-bottom: 15px;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
    justify-content: flex-start;
  }
`;

const SortButtons = styled.div`
  display: flex;
  align-items: center;
  margin: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    margin-left: auto;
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

import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { Audio } from "react-loader-spinner";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import { ExpandMore as SortUpIcon } from "@styled-icons/material/ExpandMore";
import { ExpandLess as SortDownIcon } from "@styled-icons/material/ExpandLess";

import SpriteIcon from "./common/SpriteIcon";

import useFetch from "hooks/useFetch";

import { wkPlayerBasicStatTypeObjects } from "../data/statTypeObjects";

import { getStatsFromMatchesStats } from "utils/commentaryHelperFunctions";
import GenderFilter from "./common/GenderFilter";
import IconWrapper from "./common/IconWrapper";

const WkPlayersList = ({ team }) => {
  const [players, setPlayers] = useState();
  const [sortObject, setSortObject] = useState({
    sortField: "goals",
    sortDirection: "down",
  });
  const [numberOfItemsToShow, setNumberOfItemsToShow] = useState(15);
  const [currentGenderFilter, setCurrentGenderFilter] = useState();

  const fetchUrl = `/api/players/get-wk-team-players/${team.teamId}`;
  const { response, isLoading } = useFetch(fetchUrl);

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

  useEffect(() => {
    if (response && !players) {
      window.scrollTo(0, 0);
      setPlayers(
        response.players.map((player) => {
          Object.assign(
            player,
            getStatsFromMatchesStats({
              matchesStats: player.matchesStats.filter(
                (m) => m.teamId === team.teamId
              ),
            })
          );
          return player;
        })
      );
    }
  }, [players, response, team.teamId]);

  const handleSetGenderFilter = (gender) => {
    setCurrentGenderFilter(gender === currentGenderFilter ? null : gender);
  };

  const handleShowAll = () => {
    setNumberOfItemsToShow(9999999);
  };

  const { sortField, sortDirection } = sortObject;
  return (
    <Container>
      {isLoading && (
        <CentreWrapper>
          <Audio
            height="100"
            width="100"
            color="#4fa94d"
            ariaLabel="audio-loading"
            wrapperStyle={{}}
            wrapperClass="wrapper-class"
            visible={true}
          />
        </CentreWrapper>
      )}
      <FilterRow>
        <GenderFilter
          currentGenderFilter={currentGenderFilter}
          handleSetGenderFilter={handleSetGenderFilter}
        />
      </FilterRow>
      <TableHeader>
        <PlayerWrapper />
        <HeaderStatsWrapper>
          {wkPlayerBasicStatTypeObjects.map((statTypeObject) => {
            const { statType, statLabel, width } = statTypeObject;
            return (
              <StatWrapper
                key={statType}
                width={width - 2}
                onClick={() => handleSortClicked(statTypeObject.valueField)}
              >
                <SortIconWrapper size={22}>
                  {sortField === statTypeObject.valueField &&
                    sortDirection === "down" && <SortUpIcon />}
                  {sortField === statTypeObject.valueField &&
                    sortDirection === "up" && <SortDownIcon />}
                </SortIconWrapper>
                <StatLabel>{statLabel}</StatLabel>
              </StatWrapper>
            );
          })}
        </HeaderStatsWrapper>
      </TableHeader>
      <PlayersTable>
        {players &&
          players
            .filter(
              (p) =>
                !currentGenderFilter || p.playerGender === currentGenderFilter
            )
            .sort((a, b) =>
              sortDirection === "up"
                ? a[sortField] > b[sortField]
                  ? 1
                  : -1
                : a[sortField] > b[sortField]
                ? -1
                : 1
            )
            .slice(0, numberOfItemsToShow)
            .map((player, index) => {
              return (
                <PlayerRow key={player.playerId} accent={index % 2 === 0}>
                  <PlayerWrapper>
                    <SpriteIcon item={team} height={16} />
                    <PlayerName href={`/wkPlayer/${player.playerUrl}`}>
                      {player.playerName}
                    </PlayerName>
                  </PlayerWrapper>
                  <RowStatsWrapper>
                    {wkPlayerBasicStatTypeObjects.map((obj) => {
                      const { statType, valueField, format, width } = obj;
                      return (
                        <StatWrapper key={statType} width={width}>
                          <StatValue>{format(player[valueField])}</StatValue>
                        </StatWrapper>
                      );
                    })}
                  </RowStatsWrapper>
                </PlayerRow>
              );
            })}
      </PlayersTable>

      {players && numberOfItemsToShow < players.length && (
        <PlayerRow>
          <ShowMoreWrapper onClick={() => handleShowAll()}>
            <ShowMoreText>show all</ShowMoreText>
            <IconWrapper size={22}>
              <MoreIcon />
            </IconWrapper>
          </ShowMoreWrapper>
        </PlayerRow>
      )}
    </Container>
  );
};

export default WkPlayersList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-top: 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
`;

const PlayerWrapper = styled.div`
  display: flex;
  align-items: center;
  margin-right: auto;
`;

const FilterRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 5px;
`;

const HeaderStatsWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  font-size: ${(props) => props.theme.commentary.fontSizes.text9}px;
  justify-content: flex-end;
`;

const RowStatsWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
`;

const StatWrapper = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
  justify-content: flex-end;
`;

const StatValue = styled.div`
  display: flex;
  justify-content: flex-end;
`;

const StatLabel = styled.div`
  display: flex;

  text-transform: uppercase;
  cursor: pointer;
  justify-content: right;
`;

const PlayerName = styled.a`
  display: flex;
  margin-left: 8px;
  text-decoration: none;
  color: ${(props) => props.theme.colours.mainColour};
`;

const PlayersTable = styled.div`
  display: flex;
  flex-direction: column;
  margin: 10px auto 5px auto;
  width: 100%;
  background-color: ${(props) => props.theme.colours.buttonBackground};
`;

const TableHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
`;

const PlayerRow = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
  align-items: center;
  min-height: 52px;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const SortIconWrapper = styled.svg`
  display: flex;
  flex-direction: row;
  width: 24px;
  height: 24px;
  padding: 2px;
  cursor: pointer;
  align-items: center;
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

const ShowMoreText = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
`;

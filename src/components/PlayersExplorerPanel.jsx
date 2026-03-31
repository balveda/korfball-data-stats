import React, { useState } from "react";
import styled from "styled-components";

import { Help as HelpIcon } from "@styled-icons/material/Help";
import IconWrapper from "./common/IconWrapper";

import LeaguesFilter from "./common/LeaguesFilter";
import GenderFilter from "./common/ChartsGenderFilter";
import DropDownSelector from "./common/DropDownSelector";
import PlayersExplorerChart from "../charts/PlayersExplorerChart";

import { playersScatterPlotConfig } from "../data/chartsConfig";

import {
  updateRangeFilters,
  getFilteredData,
  setLeagueFilterData,
  setGenderFilterData,
} from "../utils/filterHelperFunctions";

const initialDataFilterObject = {
  filters: [
    {
      type: "leagues",
      activeLeagueIds: [],
    },
    {
      type: "brushX",
      rangeFilters: [],
    },
    {
      type: "gender",
      filteredGender: null,
    },
  ],
};

const DataAttributeHelp = ({ dataAttributeX, dataAttributeY }) => {
  return (
    <DataAttributeHelpWrapper>
      <HelpItemWrapper>
        <HelpItemHeader>{dataAttributeX.label}</HelpItemHeader>
        <HelpItemText>{dataAttributeX.description}</HelpItemText>
      </HelpItemWrapper>
      <HelpItemWrapper>
        <HelpItemHeader>{dataAttributeY.label}</HelpItemHeader>
        <HelpItemText>{dataAttributeY.description}</HelpItemText>
      </HelpItemWrapper>
    </DataAttributeHelpWrapper>
  );
};

const PlayersExplorerPanel = ({ leagues, teams, players, competitions }) => {
  const [dataAttributeHelpHovered, setDataAttributeHovered] = useState(false);
  const [dataFilterObject, setDataFilterObject] = useState(
    initialDataFilterObject
  );

  const [selectedPlayer, setSelectedPlayer] = useState();
  const [hoveredPlayer, setHoveredPlayer] = useState();
  const [hoveredGender, setHoveredGender] = useState();

  const filteredGender = dataFilterObject.filters.reduce((acc, val) => {
    return !acc && val.filteredGender ? val.filteredGender : null;
  }, null);

  const handleUpdateRangeFilters = (rangeFilter) => {
    updateRangeFilters({ rangeFilter, dataFilterObject, setDataFilterObject });
  };

  const filteredPlayers = players
    ? getFilteredData({ data: players, dataFilterObject })
    : [];

  players.map((player) => {
    player.playerId = player.uniquePlayerId;
    player.goals = player.matchesStats.reduce((acc, val) => {
      return val.wkPlayerId === player.wkPlayerId ? acc + val.goals : acc;
    }, 0);
    player.shots = player.matchesStats.reduce((acc, val) => {
      return val.wkPlayerId === player.wkPlayerId ? acc + val.shots : acc;
    }, 0);
    player.numberOfAssists = player.matchesStats.reduce((acc, val) => {
      return val.wkPlayerId === player.wkPlayerId ? acc + val.assists : acc;
    }, 0);
    player.numberOfOffensiveRetentions = player.matchesStats.reduce(
      (acc, val) => {
        return val.wkPlayerId === player.wkPlayerId
          ? acc + val.offensiveRetentions
          : acc;
      },
      0
    );
    player.shotPercentage = player.shots ? player.goals / player.shots : 0;
    player.numberOfAttacks = player.matchesStats.reduce((acc, val) => {
      return val.wkPlayerId === player.wkPlayerId
        ? acc + val.numberOfAttacks
        : acc;
    }, 0);
    player.numberOfDefences = player.matchesStats.reduce((acc, val) => {
      return val.wkPlayerId === player.wkPlayerId
        ? acc + val.numberOfDefences
        : acc;
    }, 0);
    player.attackGoals = player.matchesStats.reduce((acc, val) => {
      return val.wkPlayerId === player.wkPlayerId ? acc + val.attackGoals : acc;
    }, 0);
    player.defenceGoals = player.matchesStats.reduce((acc, val) => {
      return val.wkPlayerId === player.wkPlayerId
        ? acc + val.defenceGoals
        : acc;
    }, 0);
    player.attackSuccess = player.attackGoals / player.numberOfAttacks;
    player.defenceSuccess = 1 - player.defenceGoals / player.numberOfDefences;
    player.goalsPerAttack = player.goals / player.numberOfAttacks;
    player.assistsPerAttack = player.numberOfAssists / player.numberOfAttacks;
    player.offensiveRetentionsPerAttack =
      player.numberOfOffensiveRetentions / player.numberOfAttacks;
    player.colour = competitions.find(
      (c) => c.competitionId === player.competitionId
    ).colour;
    return player;
  });

  const [dataAttributes] = useState(
    playersScatterPlotConfig.dataAttributes.filter((d) => !d.hideInComparison)
  );
  const [dataAttributeX, setDataAttributeX] = useState(dataAttributes[0]);
  const [dataAttributeY, setDataAttributeY] = useState(dataAttributes[1]);

  const onChangeXOption = (option) => {
    if (option) {
      setDataAttributeX(option);
    }
  };
  const onChangeYOption = (option) => {
    if (option) {
      setDataAttributeY(option);
    }
  };

  const onDataAttributeHelpHovered = (show) => {
    setDataAttributeHovered(show);
  };

  const onPlayerHovered = (event, player) => {
    if (player) {
      player.tooltipX = event.offsetX + 20;
      player.tooltipY = event.offsetY - 20;
      setHoveredPlayer(player);
    } else {
      setHoveredPlayer(null);
    }
  };

  const handleLeagueFilter = (leagues) => {
    setLeagueFilterData({
      activeLeagueIds: leagues.filter((l) => l.active).map((l) => l.leagueId),
      dataFilterObject,
      setDataFilterObject,
    });
  };

  const handleSetGenderFilter = (gender) => {
    if (filteredGender && filteredGender === gender) {
      setGenderFilterData({
        filteredGender: null,
        dataFilterObject,
        setDataFilterObject,
      });
    } else {
      setGenderFilterData({
        filteredGender: gender,
        dataFilterObject,
        setDataFilterObject,
      });
    }
  };

  return (
    <Container>
      <SelectOptionsPanel>
        <TitleRow>
          <Title>{playersScatterPlotConfig.title}</Title>
          {leagues && (
            <LeaguesFilter
              leagues={leagues}
              handleLeagueFilter={handleLeagueFilter}
            />
          )}
        </TitleRow>
        <SelectRow>
          <SelectsWrapper>
            <FilterLabel>Compare</FilterLabel>
            <DropDownSelector
              items={[...dataAttributes]}
              itemKey="dataAttribute"
              valueKey="label"
              placeholder="select x option"
              width={300}
              onChange={onChangeXOption}
              initialItem={dataAttributes[0]}
              closeOnClickOutside={true}
              idRef="xOption"
            />
            <FilterLabel>vs</FilterLabel>
            <DropDownSelector
              items={[...dataAttributes]}
              itemKey="dataAttribute"
              valueKey="label"
              placeholder="select y option"
              width={300}
              onChange={onChangeYOption}
              initialItem={dataAttributes[1]}
              closeOnClickOutside={true}
              idRef="yOption"
            />
            <HelpIconWrapper
              size={22}
              onMouseEnter={() => onDataAttributeHelpHovered(true)}
              onMouseLeave={() => onDataAttributeHelpHovered(false)}
            >
              <HelpIcon />
            </HelpIconWrapper>
          </SelectsWrapper>
          <GenderFilter
            handleSetGenderFilter={handleSetGenderFilter}
            filteredGender={filteredGender}
            setHoveredGender={setHoveredGender}
            hoveredGender={hoveredGender}
          />
        </SelectRow>
      </SelectOptionsPanel>
      <BottomSection>
        <ChartSection>
          {players && (
            <PlayersExplorerChart
              teams={teams}
              filteredPlayers={filteredPlayers}
              dataAttributeX={dataAttributeX}
              dataAttributeY={dataAttributeY}
              charts={[playersScatterPlotConfig]}
              onPlayerHovered={onPlayerHovered}
              setSelectedPlayer={setSelectedPlayer}
              leagues={leagues}
              selectedPlayer={selectedPlayer}
              players={players}
              hoveredPlayer={hoveredPlayer}
              competitions={competitions}
              handleUpdateRangeFilters={handleUpdateRangeFilters}
              hoveredGender={hoveredGender}
            />
          )}
        </ChartSection>
        {dataAttributeHelpHovered && (
          <DataAttributeHelp
            dataAttributeX={dataAttributeX}
            dataAttributeY={dataAttributeY}
          />
        )}
      </BottomSection>
    </Container>
  );
};

export default PlayersExplorerPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  padding: 60px 5px 5px 5px;
  height: calc(100vh - 50px);
  min-height: calc(100vh - 50px);
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
  position: relative;
`;

const TitleRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: 22px;
  padding: 5px;
  align-items: center;
  @media (min-width: 820px) {
    flex-direction: row;
  }
`;

const SelectsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  margin: auto;
  @media (min-width: 820px) {
    flex-direction: row;
  }
`;

const SelectRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: 22px;
  padding: 5px;
  align-items: center;
  @media (min-width: 1000px) {
    flex-direction: row;
  }
`;

const Title = styled.div`
  display: flex;
  font-size: 34px;
  padding: 10px;
  flex-grow: 1;
`;

const FilterLabel = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
  margin-left: 5px;
  font-size: 14px;
  padding: 5px;
  opacity: 0.6;
`;

const SelectOptionsPanel = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const BottomSection = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100%;
  position: relative;
`;

const ChartSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
`;

const HelpIconWrapper = styled(IconWrapper)`
  opacity: 0.7;
  margin-left: 5px;
`;

const DataAttributeHelpWrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 200px;
  width: 400px;
  position: absolute;
  top: 10%;
  left: 50%;
  transform: translate(-200px, -0);
  background-color: ${(props) => props.theme.colours.darkAccentBackground};
  border-radius: 5px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  padding: 10px;
`;

const HelpItemHeader = styled.div`
  display: flex;
  font-size: 33px;
  width: 100%;
  margin-top: 5px;
  margin-bottom: 5px;
`;

const HelpItemText = styled.div`
  display: flex;
  width: 100%;
  line-height: 1.4;
`;

const HelpItemWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  flex: 1;
`;

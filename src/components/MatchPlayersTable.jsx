import React, { useState } from "react";
import styled from "styled-components";

import { useDispatchUiState } from "../context/UiContext";

import { ExpandMore as SortUpIcon } from "@styled-icons/material/ExpandMore";
import { ExpandLess as SortDownIcon } from "@styled-icons/material/ExpandLess";

import SpriteIcon from "./common/SpriteIcon";
import CustomScrollContainer from "./common/CustomScrollContainer";
import PanelRow from "./common/PanelRow";

import { playerStatTypeObjects } from "../data/statTypeObjects";
import { CREATE_MODAL_OBJECT } from "../context/uiStateTypes";

const ROW_HEIGHT = 38;

const MatchPlayersTable = ({
  players,
  teams,
  noScroll,
  showNumberOfPlayers,
  linkPlayers = true,
}) => {
  const dispatchUiState = useDispatchUiState();
  const [sortObject, setSortObject] = useState({
    sortField: "goals",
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

  const { sortField, sortDirection } = sortObject;

  return (
    <Container>
      <PanelRow accent={true}>
        <LeftSection>
          <ShirtNumber />
          <PlayerName />
        </LeftSection>
        <RightSection>
          {playerStatTypeObjects
            .filter((s) => s.displayInTable)
            .map((statTypeObject) => {
              return (
                <StatWrapperHeader
                  key={`label${statTypeObject.statLabel}`}
                  onClick={() => handleSortClicked(statTypeObject.statType)}
                >
                  <StatLabel>{statTypeObject.shortLabel}</StatLabel>
                  {sortField === statTypeObject.statType && (
                    <SortIconWrapper>
                      {sortDirection === "down" && <SortUpIcon />}
                      {sortDirection === "up" && <SortDownIcon />}
                    </SortIconWrapper>
                  )}
                </StatWrapperHeader>
              );
            })}
        </RightSection>
      </PanelRow>

      {players.length === 0 && (
        <NoDataDiv>Player statistics will appear here</NoDataDiv>
      )}

      <CustomScrollContainer
        noScroll={noScroll}
        forceHeight={
          noScroll && showNumberOfPlayers
            ? showNumberOfPlayers * ROW_HEIGHT
            : null
        }
      >
        {players.length > 0 &&
          players
            .sort((a, b) => b.totalStats - a.totalStats)
            .sort((a, b) =>
              sortDirection === "up"
                ? a[sortField] > b[sortField]
                  ? 1
                  : -1
                : a[sortField] > b[sortField]
                ? -1
                : 1
            )
            .sort((a, b) => a.offPitch - b.offPitch)
            .map((player, index) => {
              const team = teams.find((t) => t.teamId === player.teamId);
              return (
                <PlayerRow
                  key={player.playerId}
                  accent={index % 2 !== 0}
                  rowHeight={ROW_HEIGHT}
                  shouldHover={true}
                  fade={player.offPitch}
                >
                  <LeftSection
                    onClick={
                      linkPlayers
                        ? (event) =>
                            dispatchUiState({
                              type: CREATE_MODAL_OBJECT,
                              payload: {
                                value: {
                                  modalType: "player",
                                  playerId: player.playerId,
                                  modalId: player.playerId,
                                  x: event.clientX,
                                  y: event.clientY,
                                  headerText: "Player details",
                                  customPosition: true,
                                },
                              },
                            })
                        : null
                    }
                  >
                    <SpriteIcon item={team} height={16} />
                    <ShirtNumber>{player.shirtNumber}</ShirtNumber>
                    <PlayerName clickable={linkPlayers}>
                      <span>{player.playerName}</span>
                    </PlayerName>
                  </LeftSection>
                  <RightSection>
                    {playerStatTypeObjects
                      .filter((s) => s.displayInTable)
                      .map((statTypeObject) => {
                        return (
                          <StatWrapper key={`stat${statTypeObject.statLabel}`}>
                            <InnerNumber>
                              {player[statTypeObject.statType]
                                ? statTypeObject.format(
                                    player[statTypeObject.statType]
                                  )
                                : ""}
                            </InnerNumber>
                          </StatWrapper>
                        );
                      })}
                  </RightSection>
                </PlayerRow>
              );
            })}
      </CustomScrollContainer>
    </Container>
  );
};

export default MatchPlayersTable;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
  flex-grow: 1;
  padding: 4px;
`;

const PlayerRow = styled(PanelRow)`
  height: ${(props) => props.rowHeight}px;
  padding-right: 5px;
`;

const ShirtNumber = styled.div`
  display: flex;
  width: 18px;
  justify-content: right;
  margin: 0 3px;
`;

const LeftSection = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 50%;
`;

const RightSection = styled.div`
  display: flex;
  flex-direction: row;
  margin-left: auto;
  width: 50%;
  padding-right: 5px;
  justify-content: space-between;
`;

const PlayerName = styled.div`
  margin-left: 5px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
`;

const StatWrapper = styled.div`
  display: flex;
  align-items: center;
  flex: 1;
  padding-right: 4px;
  justify-content: right;
`;

const StatWrapperHeader = styled.div`
  display: flex;
  align-items: center;
  flex: 1;
  justify-content: right;
  padding-right: 6px;
  cursor: pointer;
  position: relative;
`;

const InnerNumber = styled.div`
  width: 100%;
  text-align: right;
`;

const StatLabel = styled.div`
  display: flex;
  text-align: right;
  text-transform: uppercase;
  white-space: nowrap;
  opacity: 0.8;
`;

const SortIconWrapper = styled.svg`
  display: flex;
  flex-direction: row;
  position: absolute;
  top: 0px;
  right: -16px;
  width: 24px;
  height: 24px;
  padding: 2px;
  cursor: pointer;
  align-items: center;
  font-weight: bold;
`;

const NoDataDiv = styled.div`
  margin: 40px auto;
  font-size: 22px;
  opacity: 0.7;
`;

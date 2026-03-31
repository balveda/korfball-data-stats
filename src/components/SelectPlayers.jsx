import React, { useState, useMemo } from "react";
import styled from "styled-components";

import { AddCircle as AddIcon } from "@styled-icons/material/AddCircle";
import { RemoveCircle as RemoveIcon } from "@styled-icons/material/RemoveCircle";
import { Edit as EditIcon } from "@styled-icons/material/Edit";
import { PlaylistAdd as PlaylistAddIcon } from "@styled-icons/material/PlaylistAdd";

import IconWrapper from "./common/IconWrapper";

import { getUpdatedPlayers } from "../utils/playersFunctions";
import { playerStatTypeObjects } from "../data/statTypeObjects";

import { SET_PLAYER_PLAYLIST_PLAYER_IDS } from "../hooks/playlistObjectTypes";
import CustomScrollContainer from "./common/CustomScrollContainer";
import PlayerCard from "./PlayerCard";

const SelectPlayers = ({
  basePlayers,
  allActions,
  teams,
  selectedPlayerIds,
  playersSelected,
  setPlayersSelected,
  handleDispatchPlaylistObject,
}) => {
  const [sortField, setSortField] = useState("goals");

  const players = useMemo(() => {
    return getUpdatedPlayers({
      actions: allActions,
      players: basePlayers,
      allActions,
    });
  }, [allActions, basePlayers]);

  const sortFields = playerStatTypeObjects
    .filter((t) => t.playlistable)
    .map((t) => t.statType);
  return (
    <Container forceMinHeight={!playersSelected}>
      <SelectedPlayersWrapper
        border={!playersSelected && selectedPlayerIds.length > 0}
      >
        {selectedPlayerIds.length > 0 && (
          <SelectedPlayersHeader>
            <HeaderText>Selected players</HeaderText>
            <MetaButton
              onClick={() => {
                setPlayersSelected(!playersSelected);
              }}
            >
              {playersSelected ? <EditIcon /> : <PlaylistAddIcon />}
              <ButtonText>{playersSelected ? "Edit" : "Complete"}</ButtonText>
            </MetaButton>
          </SelectedPlayersHeader>
        )}
        {selectedPlayerIds.map((playerId) => {
          return (
            <SelectedPlayerWrapper
              key={playerId}
              onClick={() =>
                handleDispatchPlaylistObject({
                  type: SET_PLAYER_PLAYLIST_PLAYER_IDS,
                  payload: {
                    value: selectedPlayerIds.filter((p) => p !== playerId),
                  },
                })
              }
            >
              <PlayerCard
                player={players.find((p) => p.playerId === playerId)}
                teams={teams}
                showGenderIcon={false}
              />
              <PlayerOverlay>
                <OverlayIcon size={50}>
                  <RemoveIcon />
                </OverlayIcon>
              </PlayerOverlay>
            </SelectedPlayerWrapper>
          );
        })}
      </SelectedPlayersWrapper>

      {!playersSelected && (
        <CustomScrollContainer>
          <PlayersWrapper>
            <PlayersHeader>
              <HeaderText>Select players to add to playlist</HeaderText>
              <SelectLabel>sort:</SelectLabel>
              <Select
                defaultValue="goals"
                onChange={(e) => setSortField(e.target.value)}
              >
                {sortFields.map((sortField) => {
                  return (
                    <option key={sortField} value={sortField}>
                      {sortField}
                    </option>
                  );
                })}
              </Select>
            </PlayersHeader>
            {players
              .filter((player) => !selectedPlayerIds.includes(player.playerId))
              .sort((a, b) => (a[sortField] > b[sortField] ? -1 : 1))
              .map((player) => {
                return (
                  <PlayerWrapper
                    key={player.playerId}
                    onClick={() =>
                      handleDispatchPlaylistObject({
                        type: SET_PLAYER_PLAYLIST_PLAYER_IDS,
                        payload: {
                          value: [...selectedPlayerIds, player.playerId],
                        },
                      })
                    }
                  >
                    <PlayerCard
                      player={player}
                      teams={teams}
                      showGenderIcon={false}
                    />
                    <PlayerOverlay>
                      <OverlayIcon size={50}>
                        <AddIcon />
                      </OverlayIcon>
                    </PlayerOverlay>
                  </PlayerWrapper>
                );
              })}
          </PlayersWrapper>
        </CustomScrollContainer>
      )}
    </Container>
  );
};

export default SelectPlayers;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 16px;
  margin-top: 10px;
  width: 100%;
  height: ${(props) => (props.forceMinHeight ? "100%" : null)};
`;

const OverlayIcon = styled(IconWrapper)`
  margin: auto;
`;

const SelectLabel = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-right: 10px;
  opacity: 0.8;
`;

const Select = styled.select`
  width: 120px;
  background-color: ${(props) => props.theme.colours.modalContainerBackground};
  color: ${(props) => props.theme.colours.gray};
  margin-right: 5px;
  text-align: right;
  text-align-last: right;
  cursor: pointer;
  color: ${(props) => props.theme.colours.lightgray};
  padding: 4px;
  font-size: 16px;
  border: 0;

  option {
    text-align: right;
    background-color: ${(props) =>
      props.theme.colours.modalContainerBackground};
    color: ${(props) => props.theme.colours.lightgray};
    margin-right: 5px;
    display: flex;
    justify-content: flex-end;
    white-space: pre;
    min-height: 20px;
    padding: 0px 2px 1px;
    border: 0;
  }
`;

const HeaderText = styled.div`
  display: flex;
  margin-right: auto;
  opacity: 0.8;
`;

const SelectedPlayersHeader = styled.div`
  width: 100%;
  display: flex;
  padding: 0 5px;
  align-items: center;
`;

const PlayersHeader = styled.div`
  width: 100%;
  display: flex;
  padding: 5px;
  align-items: center;

  margin-bottom: 10px;
`;

const SelectedPlayersWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  border: 1px solid
    ${(props) =>
      props.border ? props.theme.colours.whiteOpacity60 : "transparent"};
  margin-bottom: 10px;
  border-radius: 5px;
`;

const PlayersWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  height: 100%;
`;

const SelectedPlayerWrapper = styled.div`
  display: flex;
  width: 25%;
  position: relative;
  min-height: 95px;
  opacity: 0.9;
  &:hover {
    opacity: 0.7;
  }
`;

const PlayerWrapper = styled.div`
  display: flex;
  width: 25%;
  position: relative;
  opacity: 0.7;
  min-height: 95px;
`;

const PlayerOverlay = styled.div`
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
  align-items: center;
  justify-center: center;
  opacity: 0.1;
  &:hover {
    opacity: 1;
  }
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  outline: none;
  text-decoration: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  outline: none;
`;

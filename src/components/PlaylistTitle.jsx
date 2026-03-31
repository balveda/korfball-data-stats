import React from "react";
import styled from "styled-components";

import { metaPlaylists } from "../data/playlists";

import { PlayerToken, DivisionToken } from "./common/Tokens";

const PlaylistTitle = ({ teams, match, players, playlistObject }) => {
  if (!playlistObject) return null;
  let playlistPlayers;
  let playlistDivisions;
  let title;
  if (playlistObject.metaPlaylistType) {
    const metaPlaylist = metaPlaylists.find(
      (p) => p.metaPlaylist === playlistObject.metaPlaylistType
    );
    if (metaPlaylist) {
      title = `Playlist - ${metaPlaylist.description}`;
    }
  } else {
    const homeTeam = teams.find((t) => t.teamId === match.homeTeamId);
    const awayTeam = teams.find((t) => t.teamId === match.awayTeamId);
    switch (playlistObject.playlistType) {
      case "players":
        title = `Player playlist`;
        playlistPlayers = playlistObject.selectedPlayerIds
          ? players.filter((p) =>
              playlistObject.selectedPlayerIds.includes(p.playerId)
            )
          : [];
        break;
      case "shots": {
        title = "Playlist - shots";
        const divisions = playlistObject.divisionsFilter;
        playlistDivisions = divisions.map((divisionLabel) => {
          return {
            divisionLabel,
            team: divisionLabel.includes("home") ? homeTeam : awayTeam,
          };
        });
        break;
      }
      case "attacks":
        {
          title = "Playlist - attacks";
          const attackDivisions = playlistObject.divisionsFilter;
          playlistDivisions = attackDivisions.map((divisionLabel) => {
            return {
              divisionLabel,
              team: divisionLabel.includes("home") ? homeTeam : awayTeam,
            };
          });
        }
        break;
      default:
    }
  }

  return (
    <Container>
      <Title>{title}</Title>
      {playlistPlayers && (
        <Players>
          {playlistPlayers.map((player) => {
            return (
              <PlayerWrapper key={player.playerId}>
                <PlayerToken player={player} teams={teams} />
              </PlayerWrapper>
            );
          })}
        </Players>
      )}
      {playlistDivisions && (
        <Divisions>
          {playlistDivisions.map((division) => {
            return (
              <DivisionWrapper key={division.divisionLabel}>
                <DivisionToken
                  short={true}
                  divisionLabel={division.divisionLabel}
                  team={division.team}
                />
              </DivisionWrapper>
            );
          })}
        </Divisions>
      )}
    </Container>
  );
};

export default PlaylistTitle;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  font-size: 16px;
  align-items: center;
  justify-content: center;
  padding: 5px;
  width: 100%;
`;

const Title = styled.div`
  display: flex;
  font-size: 18px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
  align-items: center;
`;

const Players = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  align-items: center;
`;

const Divisions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  align-items: center;
`;

const PlayerWrapper = styled.div`
  display: flex;
`;

const DivisionWrapper = styled.div`
  display: flex;
`;

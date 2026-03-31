import React from "react";
import styled from "styled-components";

import PlaylistPlayer from "./PlaylistPlayer";

const PlayerPlaylistWrapper = ({
  matches,
  actions,
  uniquePlayer,
  closePlaylist,
  playlistObject,
  teams,
  competitions,
  players,
}) => {
  const title = `${uniquePlayer.playerName} - ${playlistObject.type}s playlist`;

  return (
    <Container>
      <PlaylistPlayer
        matches={matches}
        actions={actions}
        playlistObject={{ ...playlistObject, title }}
        teams={teams}
        competitions={competitions}
        closePlaylist={closePlaylist}
        allActions={actions}
        players={players}
      />
    </Container>
  );
};

export default PlayerPlaylistWrapper;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 30px auto 10px auto;
  z-index: 1000;
`;

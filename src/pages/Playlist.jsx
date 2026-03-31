import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useSearchParams } from "react-router-dom";

import { useUiState } from "context/UiContext";

import SEO from "components/common/HelmetSEO";

import useFetch from "../hooks/useFetch";

import PlaylistPlayer from "../components/PlaylistPlayer";

import { teamPlaylists } from "../data/playlists";

import { getPlaylistActions } from "../utils/playlistFunctions";

const Playlist = () => {
  const uiState = useUiState();
  const [searchParams] = useSearchParams();
  const [currentPlaylist, setCurrentPlaylist] = useState();
  const [teams, setTeams] = useState();
  const [wkTeam, setWkTeam] = useState();
  const [matches, setMatches] = useState();
  const [players, setPlayers] = useState();
  const [competitions, setCompetitions] = useState();
  const [playlistActions, setPlaylistActions] = useState([]);
  const [playlistType, setPlaylistType] = useState();
  const [player, setPlayer] = useState();

  const isAttackPlaylist = teamPlaylists.find(
    (t) => t.param === searchParams.get("playlist")
  )?.isAttackPlaylist;

  const domain = searchParams.get("domain");
  const wkTeamId = searchParams.get("teamId");
  const playerUrl = searchParams.get("playerName");
  const { playlistVideoWidth, windowWidth } = uiState;
  const showHeaderAtBottom = windowWidth - playlistVideoWidth < 30;

  const apiUrl =
    domain === "team"
      ? `/api/teams/getPlaylistData${
          isAttackPlaylist ? "Attack" : "Defence"
        }/${wkTeamId}`
      : `/api/players/getPlaylistData/${searchParams.get(
          "playlist"
        )}/${playerUrl}`;
  const { response } = useFetch(apiUrl);

  useEffect(() => {
    if (response) {
      const filteredCompetitionId = parseInt(searchParams.get("competitionId"));
      const actions = filteredCompetitionId
        ? response.actions.filter(
            (a) => a.competitionId === filteredCompetitionId
          )
        : response.actions;
      const matches = filteredCompetitionId
        ? response.matches.filter(
            (a) => a.competitionId === filteredCompetitionId
          )
        : response.matches;
      setMatches(matches);
      setTeams(response.teams);
      setWkTeam(response.wkTeam);
      setCompetitions(response.competitions);
      setPlayers(response.players);
      setPlayer(response.player);
      switch (searchParams.get("domain")) {
        case "player":
          switch (searchParams.get("playlist")) {
            case "goals":
              setCurrentPlaylist({
                type: "goals",
                matchId: searchParams.get("matchId"),
                domain: "player",
              });
              setPlaylistType("goals");
              break;
            case "shots":
              setCurrentPlaylist({
                type: "shots",
                matchId: searchParams.get("matchId"),
                domain: "player",
              });
              setPlaylistType("shots");
              break;
            default:
              setCurrentPlaylist(null);
          }
          setPlaylistActions(actions);
          break;
        case "team":
          if (searchParams.get("playlist")) {
            const teamPlaylistObject = teamPlaylists.find(
              (p) => p.param === searchParams.get("playlist")
            );
            if (teamPlaylistObject) {
              setCurrentPlaylist(teamPlaylistObject);
              setPlaylistType(teamPlaylistObject.playlistType);

              setPlaylistActions(
                getPlaylistActions({
                  actions,
                  playlistObject: teamPlaylistObject,
                })
              );
            }
          }
          break;
        default:
          setCurrentPlaylist(null);
      }
    }
  }, [response, searchParams]);

  let title;

  switch (domain) {
    case "team":
      title =
        wkTeam && currentPlaylist
          ? `${wkTeam.teamName} - ${currentPlaylist.label}`
          : "";
      break;
    case "player":
      title =
        player && currentPlaylist
          ? `${player.playerName} - ${currentPlaylist.type} playlist`
          : "";
      break;
    default:
  }

  return (
    <Container showHeaderAtBottom={showHeaderAtBottom}>
      <SEO title={title} description={title} url={window.document.href} />
      {matches && playlistActions && (
        <PlaylistPlayer
          allMatches={matches}
          allActions={playlistActions}
          playlistObject={{ type: playlistType, domain: "team", title }}
          teams={teams}
          competitions={competitions}
          closePlaylist={() => {}}
          players={players}
          team={wkTeam}
          showHeaderAtBottom={showHeaderAtBottom}
        />
      )}
    </Container>
  );
};

export default Playlist;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: 100%;
  margin: 0 auto;
  max-width: 100%;
  @media (${(props) => props.theme.device.laptop}) {
    min-height: calc(100vh);
  }
  ${(props) =>
    !props.showHeaderAtBottom &&
    `max-height: 100vh;
  overflow-y: hidden;`};
`;

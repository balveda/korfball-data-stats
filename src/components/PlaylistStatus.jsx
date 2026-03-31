import React from "react";
import styled from "styled-components";

import Scoreboard from "./common/StaticScoreboard";

import { getAttackInformation } from "utils/getAttackInformation";
import { convertToMinutes } from "utils/formatText";

const PlaylistStatus = ({
  match,
  playlistObject,
  currentAction,
  allActions,
  teams,
}) => {
  // not in use atm
  const videoPlayerObject =
    match && match.videoRef && match.videoRef.getInternalPlayer
      ? match.videoRef?.getInternalPlayer()
      : null;

  const playedSeconds =
    videoPlayerObject && videoPlayerObject.getCurrentTime
      ? videoPlayerObject.getCurrentTime()
      : null;
  const attackInformation =
    playlistObject.type === "attacks" && currentAction
      ? getAttackInformation({ currentAction, actions: allActions })
      : null;

  const homeTeam = teams.find((t) => t.teamId === match.wkHomeTeamId);
  const awayTeam = teams.find((t) => t.teamId === match.wkAwayTeamId);

  return (
    <Container>
      <PlaylistTitle>{`${playlistObject.title}`}</PlaylistTitle>
      {currentAction && playedSeconds && (
        <Scoreboard
          teams={[homeTeam, awayTeam]}
          match={match}
          actions={allActions.filter(
            (a) =>
              a.createdAt < playedSeconds && a.matchId === currentAction.matchId
          )}
          videoState={{ playedSeconds }}
        />
      )}

      {playlistObject.type === "attacks" && attackInformation && (
        <>
          <Label>Attack duration:</Label>
          <Stat>{convertToMinutes(attackInformation.attackDuration)}</Stat>
        </>
      )}
    </Container>
  );
};

export default PlaylistStatus;

const Container = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  padding: 4px;
`;

const PlaylistTitle = styled.div`
  display: flex;
  margin-right: auto;
  overflow: hidden;
  font-size: 16px;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

const Label = styled.div`
  display: flex;
  font-size: 12px;
`;

const Stat = styled.div`
  display: flex;
  font-size: 12px;
  margin-left: 5px;
`;

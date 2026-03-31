import React from "react";
import styled from "styled-components";

import PlaylistCompetitionHeader from "./PlaylistCompetitionHeader";
import MatchWithActions from "./MatchWithActions";

const VideoShortPlaylist = ({
  teams,
  players,
  playlistActions,
  matches,
  competitions,
  dispatchVideoShortActions,
  handleToggleCompetition,
  handleToggleMatch,
  handleShowHideActionSettings,
}) => {
  return (
    <Container>
      {competitions.map((competition) => {
        const competitionMatches = matches.filter(
          (m) => m.competitionId === competition.competitionId
        );

        return (
          <CompetitionWrapper key={competition.competitionId}>
            <PlaylistCompetitionHeader
              competition={competition}
              height={20}
              handleToggleCompetition={handleToggleCompetition}
            />
            {competitionMatches.map((match) => {
              const matchActions = playlistActions.filter(
                (a) => a.matchId === match.matchId
              );
              return (
                <MatchWithActions
                  key={match.matchId}
                  match={match}
                  teams={teams}
                  players={players}
                  actions={matchActions}
                  dispatchVideoShortActions={dispatchVideoShortActions}
                  handleToggleMatch={handleToggleMatch}
                  handleShowHideActionSettings={handleShowHideActionSettings}
                />
              );
            })}
          </CompetitionWrapper>
        );
      })}
    </Container>
  );
};

export default VideoShortPlaylist;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 10px;
  height: 100%;
  min-height: 400px;
  height: 100%;
  flex-grow: 1;
  margin-right: 10px;
`;

const CompetitionWrapper = styled.div`
  padding: 5px;
  width: 100%;
  min-height: 25px;
  justify-content: center;
  align-items: center;
`;

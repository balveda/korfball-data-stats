import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { Audio } from "react-loader-spinner";
import { useSearchParams, useNavigate } from "react-router-dom";
// import { useUser } from "../context/UserContext";

import useFetch from "../hooks/useFetch";
import useVideoShortActions from "../hooks/useVideoShortActions";

import SEO from "../components/common/HelmetSEO";

import { createVideoShort } from "api/apiFunctions";

import {
  ADD_INITIAL_ACTIONS_TO_VIDEO_SHORT,
  TOGGLE_COMPETITION_IN,
  TOGGLE_COMPETITION_OUT,
  TOGGLE_MATCH_IN,
  TOGGLE_MATCH_OUT,
  SHOW_ACTION_SETTINGS,
  HIDE_ACTION_SETTINGS,
} from "../hooks/allActionsTypes";

import VideoShortPlaylist from "components/VideoShortPlaylist";
import VideoShortStatus from "components/VideoShortsStatus";

const CreateVideo = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [videoShortActions, dispatchVideoShortActions] = useVideoShortActions(
    []
  );

  const [competitions, setCompetitions] = useState();
  const [teams, setTeams] = useState();
  const [matches, setMatches] = useState();
  const [player, setPlayer] = useState();
  // eslint-disable-next-line no-unused-vars
  const [players, setPlayers] = useState();

  const competitionId = searchParams.get("competitionId");
  const playerUrl = searchParams.get("playerUrl");
  const fetchUrl = `/api/players/getPlayerData/${playerUrl}${
    competitionId ? `/${competitionId}` : ""
  }`;
  const { response, isLoading } = useFetch(fetchUrl);

  useEffect(() => {
    if (response && !player) {
      const { player, teams, competitions, matches, actions, players } =
        response;
      setCompetitions([
        ...competitions.map((c) => {
          c.showAllActions = true;
          return c;
        }),
      ]);
      setTeams(teams);
      setMatches([
        ...matches.map((m) => {
          m.showAllActions = true;
          return m;
        }),
      ]);
      setPlayer(player);
      setPlayers(players);
      dispatchVideoShortActions({
        type: ADD_INITIAL_ACTIONS_TO_VIDEO_SHORT,
        payload: { value: actions.filter((a) => a.goal), player },
      });
    }
  }, [dispatchVideoShortActions, player, response]);

  // const { user } = useUser();

  const playlistActions = videoShortActions
    ? videoShortActions.filter((a) => a.goal)
    : [];

  const playlistMatches = matches
    ? matches.filter((m) => {
        return playlistActions
          .filter((a) => a.matchId === m.matchId)
          .find((a) => a.goal)
          ? true
          : false;
      })
    : [];

  const handleToggleCompetition = ({ competitionId }) => {
    setCompetitions([
      ...competitions.map((competition) => {
        if (competition.competitionId === competitionId) {
          competition.showAllActions = !competition.showAllActions;
        }
        return competition;
      }),
    ]);
    const competitionMatchIds = playlistMatches
      .filter((m) => m.competitionId === competitionId)
      .map((m) => m.matchId);
    if (
      competitions
        .filter((c) => c.competitionId === competitionId)
        .reduce((acc, val) => {
          return !acc && val.competitionId === competitionId
            ? val.showAllActions
            : acc;
        }, false)
    ) {
      dispatchVideoShortActions({
        type: TOGGLE_COMPETITION_IN,
        payload: { competitionMatchIds },
      });
      setMatches([
        ...matches.map((match) => {
          if (match.competitionId === competitionId) {
            match.showAllActions = true;
          }
          return match;
        }),
      ]);
    } else {
      dispatchVideoShortActions({
        type: TOGGLE_COMPETITION_OUT,
        payload: { competitionMatchIds },
      });
      setMatches([
        ...matches.map((match) => {
          if (match.competitionId === competitionId) {
            match.showAllActions = false;
          }

          return match;
        }),
      ]);
    }
  };

  const handleToggleMatch = ({ matchId }) => {
    const match = matches.find((m) => m.matchId);
    if (match.showAllActions) {
      dispatchVideoShortActions({
        type: TOGGLE_MATCH_OUT,
        payload: { matchId },
      });
      setMatches([
        ...matches.map((match) => {
          if (match.matchId === matchId) {
            match.showAllActions = false;
          }
          return match;
        }),
      ]);
    } else {
      dispatchVideoShortActions({
        type: TOGGLE_MATCH_IN,
        payload: { matchId },
      });
      setMatches([
        ...matches.map((match) => {
          if (match.matchId === matchId) {
            match.showAllActions = true;
          }
          return match;
        }),
      ]);
    }
  };

  const handleShowHideActionSettings = ({ actionId, show }) => {
    if (show) {
      dispatchVideoShortActions({
        type: SHOW_ACTION_SETTINGS,
        payload: { actionId },
      });
    } else {
      dispatchVideoShortActions({
        type: HIDE_ACTION_SETTINGS,
        payload: { actionId },
      });
    }
  };

  const handleCreateVideo = async () => {
    const videoActions = videoShortActions
      .filter((a) => a.show)
      .map((a) => {
        return {
          actionId: a.actionId,
          actionIndex: a.actionIndex,
          actionType: a.actionType,
          goal: a.goal,
          shootingPlayerId: a.shootingPlayerId,
          matchId: a.matchId,
          offsetAfter: a.offsetAfter,
          offsetBefore: a.offsetBefore,
          caption: a.caption,
        };
      });
    const videoMatches = matches.filter((m) =>
      videoActions.find((a) => a.matchId === m.matchId)
    );

    await createVideoShort({
      actions: videoActions,
      player,
      matches: videoMatches.map((m) => {
        return { matchId: m.matchId };
      }),
      competitions: competitions
        .filter((c) =>
          videoMatches.find((m) => m.competitionId === c.competitionId)
        )
        .map((c) => {
          return { competitionId: c.competitionId };
        }),
      settings: {
        type: "player",
        title: `Goals from ${player.playerName}`,
        playerId: player.playerId,
        offsetBefore: 3,
        offsetAfter: 3,
      },
    }).then((result) => {
      if (result.videoShortId) {
        navigate(`/video-short/${result.videoShortId}`);
      }
    });
  };

  return (
    <Container>
      {player && (
        <SEO
          title="Create video"
          description="Create video from data"
          url={window.document.location}
        />
      )}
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

      {player && (
        <InnerContainer>
          <VideoShortStatus
            actions={playlistActions}
            handleCreateVideo={handleCreateVideo}
          />
          <PlayerHeader>{player.playerName}</PlayerHeader>
          <Section>
            <VideoShortPlaylist
              playlistActions={playlistActions}
              matches={playlistMatches}
              players={[player]}
              teams={teams}
              competitions={competitions}
              dispatchVideoShortActions={dispatchVideoShortActions}
              handleToggleCompetition={handleToggleCompetition}
              handleToggleMatch={handleToggleMatch}
              handleShowHideActionSettings={handleShowHideActionSettings}
            />
          </Section>
        </InnerContainer>
      )}
    </Container>
  );
};

export default CreateVideo;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  height: 100%;
  padding: 60px 5px 5px 5px;
  min-height: calc(100vh - 50px);
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  width: 100%;
  max-width: ${(props) =>
    props.full
      ? props.theme.layout.maxAppWidth / 1
      : props.theme.layout.maxAppWidth / 2}px;
`;

const PlayerHeader = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  margin: 20px auto 5px auto;
  font-size: 32px;
  position: relative;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

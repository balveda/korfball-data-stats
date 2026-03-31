import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useParams } from "react-router-dom";
import { useUiState } from "context/UiContext";

import SEO from "components/common/HelmetSEO";

import useFetch from "../hooks/useFetch";
import useActionIndex from "../hooks/useActionIndex";

import VideoShortPlayer from "../components/VideoShortPlayer";

import useVideoShortActions from "../hooks/useVideoShortActions";
import { ADD_INITIAL_ACTIONS_TO_VIDEO_SHORT } from "hooks/allActionsTypes";

const videoCropDimensions = {
  videoWidth: 1920,
  videoHeight: 1080,
  cropX: 660,
  cropY: 6.666666666666629,
  cropWidth: 600,
  cropHeight: 1066.6666666666667,
};

const VideoShort = () => {
  const uiState = useUiState();
  const { videoShortId } = useParams();
  const [videoShortActions, dispatchVideoShortActions] = useVideoShortActions(
    []
  );
  const { currentActionIndex, dispatchCurrentActionIndex } = useActionIndex(0);
  // eslint-disable-next-line no-unused-vars
  const [teams, setTeams] = useState();
  // eslint-disable-next-line no-unused-vars
  const [team, setTeam] = useState();
  const [matches, setMatches] = useState();
  // eslint-disable-next-line no-unused-vars
  const [players, setPlayers] = useState();
  const [competitions, setCompetitions] = useState();
  const [videoShortSettings, setVideoShortSettings] = useState();
  const [player, setPlayer] = useState();

  const { playlistVideoWidth, windowWidth } = uiState;
  const showHeaderAtBottom = windowWidth - playlistVideoWidth < 30;

  const { response } = useFetch(
    `/api/videoShorts/getVideoShort/${videoShortId}`
  );

  useEffect(() => {
    if (response) {
      const { videoActions, teams, players, team, settings, matches } =
        response.data;
      setMatches(matches);
      setTeams(teams);
      setTeam(team);
      setCompetitions(competitions);
      setPlayers(players);
      setPlayer(player);
      dispatchVideoShortActions({
        type: ADD_INITIAL_ACTIONS_TO_VIDEO_SHORT,
        payload: {
          value: videoActions.filter((a) => a.goal),
          players,
        },
      });
      setVideoShortSettings(settings);
    }
  }, [competitions, dispatchVideoShortActions, matches, player, response]);

  const currentAction = videoShortActions.reduce((acc, val) => {
    return !acc && val.videoShortActionIndex === currentActionIndex ? val : acc;
  }, null);

  return (
    <Container showHeaderAtBottom={showHeaderAtBottom}>
      <SEO
        title={videoShortSettings?.title}
        description={videoShortSettings?.title}
        url={window.document.href}
      />
      {currentAction && matches && videoShortActions.length && (
        <PlayerWrapper>
          <VideoShortPlayer
            matches={matches}
            actions={videoShortActions}
            videoShortSettings={videoShortSettings}
            showHeaderAtBottom={showHeaderAtBottom}
            videoCropDimensions={videoCropDimensions}
            dispatchVideoShortActions={dispatchVideoShortActions}
            currentAction={currentAction}
            dispatchCurrentActionIndex={dispatchCurrentActionIndex}
            currentActionIndex={currentActionIndex}
          />
        </PlayerWrapper>
      )}
    </Container>
  );
};

export default VideoShort;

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
`;

const PlayerWrapper = styled.div`
  display: flex;
  height: 500px;
  margin: auto;
`;

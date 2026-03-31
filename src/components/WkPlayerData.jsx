import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

import { Audio } from 'react-loader-spinner';
import { Edit } from '@styled-icons/material/Edit';
import { PersonalVideo } from '@styled-icons/material/PersonalVideo';
import { RecordVoiceOver as Pronounce } from '@styled-icons/material/RecordVoiceOver';

import useFetch from '../hooks/useFetch';
import SEO from '../components/common/HelmetSEO';

import WkPlayerTeamData from './WkPlayerTeamData';
import { sortByTrueField } from 'utils/commentaryHelperFunctions';
import CommentaryPlayerMatch from './commentary/CommentaryPlayerMatch';
import ProununciationPanel from './PronunciationPanel';

const getCompetitionTeamId = ({ player, competitionId }) => {
  const competitionMatches =
    player && competitionId
      ? player.matchesStats.filter((c) => c.competitionId === competitionId)
      : [];
  return competitionMatches.reduce((acc, val) => {
    return !acc ? val.teamId : acc;
  }, null);
};

const WkPlayerData = ({
  playerUrl,
  competitionId,
  setMetaData,
  matchId,
  players,
  actions,
  handleSetActivePlayer,
}) => {
  const displayAsModal = !!handleSetActivePlayer;
  const [competitions, setCompetitions] = useState();
  const [teams, setTeams] = useState();
  const [matches, setMatches] = useState();
  const [player, setPlayer] = useState();
  const [showPronounce, setShowPronounce] = useState(false);
  const [noPlayerError, setNoPlayerError] = useState(false);

  const fetchUrl = `/api/players/get-wk-player-data/${playerUrl}`;
  const { response, isLoading } = useFetch(fetchUrl);
  useEffect(() => {
    if (response?.error) {
      setNoPlayerError(true);
    }
    if (response?.player && !player) {
      window.scrollTo(0, 0);
      let player = response.player;
      const validMatchIds = [
        ...player.matchesStats
          .filter((m) => m.timeOnPitch > 0)
          .map((m) => m.matchId),
        matchId,
      ];
      let matches = response.matches.filter((m) =>
        validMatchIds.includes(m.matchId),
      );
      const validCompetitionIds = [
        ...matches.map((m) => m.competitionId),
        competitionId,
      ].reduce((acc, val) => (acc.includes(val) ? acc : [...acc, val]), []);
      let competitions = response.competitions.filter((c) =>
        validCompetitionIds.includes(c.competitionId),
      );
      // uncomment to only show stats with lower matchId
      // if (matchId) {
      //   matches = response.matches.filter((m) => m.matchId <= matchId);
      //   competitions = response.competitions.filter((c) =>
      //     matches.map((m) => m.competitionId).includes(c.competitionId)
      //   );
      //   player = {
      //     ...response.player,
      //     matchesStats: response.player.matchesStats.filter(
      //       (m) => m.matchId < matchId
      //     ),
      //   };
      // }
      setCompetitions(
        competitions.map((competition) => {
          if (competitionId) {
            competition.visible = competition.competitionId === competitionId;
          }
          return competition;
        }),
      );

      setTeams(
        response.teams.map((team) => {
          team.visible = true;
          team.showCareerStats = true;
          return team;
        }),
      );
      setMatches(matches);
      setPlayer({
        ...player,
        matchesStats: player.matchesStats.filter((m) =>
          validMatchIds.includes(m.matchId),
        ),
        visibleCompetitionsForTeamIds: [],
        taggedStatisticTeamIds: response.taggedStatisticTeamIds,
      });
    }
  }, [competitionId, matchId, player, response]);

  const handleClickToggleTeam = ({ teamId, newVisible }) => {
    setTeams((state) => [
      ...state.map((s) => {
        s.visible = s.teamId === teamId ? newVisible : s.visible;
        if (newVisible) {
          s.showCareerStats = s.teamId === teamId ? true : s.showCareerStats;
        }
        return s;
      }),
    ]);
  };

  const handleShowTeamCareerStats = ({ teamId, newVisible }) => {
    setTeams((state) => [
      ...state.map((s) => {
        s.showCareerStats =
          s.teamId === teamId ? newVisible : s.showCareerStats;
        return s;
      }),
    ]);
  };

  const handleShowTeamCompetitions = ({ teamId, newVisible }) => {
    setPlayer((state) => {
      return {
        ...state,
        visibleCompetitionsForTeamIds: newVisible
          ? [
              ...state.visibleCompetitionsForTeamIds.filter(
                (c) => c === teamId,
              ),
              teamId,
            ]
          : [
              ...state.visibleCompetitionsForTeamIds.filter(
                (c) => c !== teamId,
              ),
            ],
      };
    });
  };

  const handleShowPronounce = ({ newVisible }) => {
    setShowPronounce(newVisible);
  };

  const competitionTeamId = getCompetitionTeamId({ player, competitionId });

  const playerTeamIds = player
    ? competitionTeamId
      ? [
          competitionTeamId,
          ...player.matchesStats
            .filter((m) => m.teamId !== competitionTeamId)
            .reduce((acc, val) => {
              return acc.includes(val.teamId) ? acc : [...acc, val.teamId];
            }, []),
        ]
      : sortByTrueField(player.matchesStats, 'seniorInternationalMatch').reduce(
          (acc, val) => {
            return acc.includes(val.teamId) ? acc : [...acc, val.teamId];
          },
          [],
        )
    : [];

  const playerName =
    players?.length && player
      ? players.reduce((acc, val) => {
          return val.playerId === player.playerId ? val.playerName : acc;
        }, null)
      : player
      ? player.playerName
      : '';

  console.log(teams);
  return (
    <Container>
      {setMetaData && player && (
        <SEO
          title={player.playerName}
          description={player.playerName}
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
      {noPlayerError && <ErrorMessage>Cannot find player</ErrorMessage>}
      {player && (
        <InnerContainer>
          <PlayerHeader>
            <PlayerName longName={playerName?.length > 24}>
              {playerName}
            </PlayerName>
            <IconsWrapper>
              {displayAsModal && (
                <EditIcon onClick={() => handleSetActivePlayer(player)} />
              )}
              <PronounceIcon
                onClick={() =>
                  handleShowPronounce({ newVisible: !showPronounce })
                }
              />
              {player.taggedStatisticTeamIds.length > 0 && (
                <VideoSection
                  href={`/player/${player.playerUrl}`}
                  target="_blank"
                  right={!displayAsModal}
                >
                  <VideoText>View video clips</VideoText>
                  <VideoIcon />
                </VideoSection>
              )}
            </IconsWrapper>
          </PlayerHeader>
          {showPronounce && (
            <ProununciationPanel
              playerName={player.playerName}
              country={player.country}
            />
          )}
          {matchId &&
            players.length > 0 &&
            matches &&
            matches.find((m) => m.matchId === matchId) && (
              <CommentaryPlayerMatch
                match={matches.find((m) => m.matchId === matchId)}
                teams={teams}
                actions={actions}
                playerId={player.playerId}
                players={players}
              />
            )}
          {playerTeamIds.map((teamId) => {
            const team = teams.find((t) => t.teamId === teamId);
            if (!team) return null;
            return (
              <WkPlayerTeamData
                key={teamId}
                player={player}
                teams={teams}
                handleClickToggleTeam={handleClickToggleTeam}
                handleShowTeamCareerStats={handleShowTeamCareerStats}
                handleShowTeamCompetitions={handleShowTeamCompetitions}
                team={team}
                competitions={competitions}
                setCompetitions={setCompetitions}
                matches={matches}
              />
            );
          })}
        </InnerContainer>
      )}
    </Container>
  );
};

export default WkPlayerData;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-top: 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  width: 100%;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
`;

const PlayerHeader = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  position: relative;
  align-items: center;
  margin-bottom: 10px;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
    margin-bottom: 0;
  }
`;

const IconsWrapper = styled.div`
  display: flex;
  margin-bottom: 10px;
  margin-top: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    margin-bottom: 0;
    margin-top: 0;
  }
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const EditIcon = styled(Edit)`
  cursor: pointer;
  align-item: left;
  height: 32px;
  margin-right: 10px;
  margin-top: 0;
  opacity: 0.8;
  border-radius: 50%;
  padding: 5px;
  opacity: 0.8;
  border: 1px solid transparent;
  &:hover {
    opacity: 1;
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  }
`;

const PronounceIcon = styled(Pronounce)`
  cursor: pointer;
  align-item: left;
  height: 38px;
  margin-right: 10px;
  margin-top: 0;
  opacity: 0.8;
  border-radius: 50%;
  padding: 5px;
  border: 1px solid transparent;
  opacity: 0.8;
  &:hover {
    opacity: 1;
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  }
`;

const VideoSection = styled.a`
  display: flex;
  align-items: center;
  text-decoration: none;
  outline: none;
  cursor: pointer;
  color: ${(props) => props.theme.colours.mainColour};
  opacity: 0.8;
  border: 1px solid transparent;
  padding: 5px;
  margin-left: ${(props) => (props.right ? 'auto' : '5px')};
  border-radius: 5px;
  &:hover {
    opacity: 1;
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  }
`;

const VideoText = styled.div`
  display: flex;
  font-size: 16px;
  margin-right: 5px;
`;

const VideoIcon = styled(PersonalVideo)`
  cursor: pointer;
  align-item: left;
  height: 20px;
`;

const PlayerName = styled.div`
  display: flex;
  font-size: ${(props) => (props.longName ? '20px' : '30px')};
  margin-bottom: 10px;
  @media (${(props) => props.theme.device.tablet}) {
    margin-right: 10px;
    margin-bottom: 0;
  }
`;

const ErrorMessage = styled.div`
  display: flex;
  width: 100%;
  height: 60px;
  margin-top: 100px;
  justify-content: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  opacity: 0.7;
`;

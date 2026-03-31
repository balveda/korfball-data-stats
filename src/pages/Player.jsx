import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { Audio } from "react-loader-spinner";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { useUser } from "../context/UserContext";

import useFetch from "../hooks/useFetch";

import { OndemandVideo as PlaylistIcon } from "@styled-icons/material/OndemandVideo";
import { Camera as CameraIcon } from "@styled-icons/material/Camera";

import SEO from "../components/common/HelmetSEO";
import PlayerCompetitionMatches from "../components/PlayerCompetitionMatches";

import IconWrapper from "../components/common/IconWrapper";
import SpriteIcon from "../components/common/SpriteIcon";

const percentage0 = (d) => (!isNaN(d) ? `${parseInt(d * 100, 10)}%` : "-");

const Player = () => {
  const { playerUrl } = useParams();
  const [competitions, setCompetitions] = useState();
  const [teams, setTeams] = useState();
  const [matches, setMatches] = useState();
  const [actions, setActions] = useState();
  const [player, setPlayer] = useState();

  const [searchParams] = useSearchParams();
  const competitionId = searchParams.get("competitionId");
  const fetchUrl = `/api/players/getPlayerData/${playerUrl}${
    competitionId ? `/${competitionId}` : ""
  }`;
  const { response, isLoading } = useFetch(fetchUrl);

  useEffect(() => {
    if (response && !response.errro && !player) {
      const { player, teams, competitions, matches, actions } = response;
      setCompetitions(competitions);
      setTeams(teams);
      setMatches(matches);
      setActions(actions);
      setPlayer(player);
    }
  }, [player, response]);

  const { user } = useUser();

  if (response?.error) {
    return (
      <Container>
        <ErrorMessage>{response.error}</ErrorMessage>
      </Container>
    );
  }

  return (
    <Container>
      {player && (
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

      {player && (
        <InnerContainer>
          <PlayerHeader>
            <PlayerName>{player.playerName}</PlayerName>
            <IKFLink to={`/wkPlayer/${player.playerUrl}`}>
              <SpriteIcon iconName="IKFLogo" height={18} />
              <IKFLinkText>IKF statistics</IKFLinkText>
            </IKFLink>
          </PlayerHeader>
          {player.wkCloneTeamIds.map((wkTeamId) => {
            const stats = player.matchesStats.filter(
              (s) => s.wkTeamId === wkTeamId
            );
            const numberOfMatches = stats.length;
            const playerTeamStats = {};
            [
              "shots",
              "goals",
              "numberOfAttacks",
              "numberOfDefences",
              "attackGoals",
              "defenceGoals",
            ].forEach((d) => {
              playerTeamStats[d] = stats.reduce((acc, val) => {
                return acc + val[d];
              }, 0);
            });
            const team = teams.find((t) => t.wkTeamId === wkTeamId);
            return (
              <TeamTable key={team.wkTeamId}>
                <TeamTableHeader>
                  <SpriteIcon item={team} height={24} />
                  <TeamName>{team.teamName}</TeamName>
                </TeamTableHeader>
                <TeamRow>
                  <StatLabel>Matches</StatLabel>
                  <StatValue>{numberOfMatches}</StatValue>
                </TeamRow>
                <TeamRow accent>
                  <StatLabel>Shots</StatLabel>
                  <StatValue data-test-id="playerShots">
                    {playerTeamStats.shots}
                  </StatValue>
                </TeamRow>
                <TeamRow>
                  <StatLabel>Goals</StatLabel>
                  <StatValue data-test-id="playerGoals">
                    {playerTeamStats.goals}
                  </StatValue>
                </TeamRow>
                <TeamRow accent>
                  <StatLabel>Shot percentage</StatLabel>
                  <StatValue>
                    {percentage0(playerTeamStats.goals / playerTeamStats.shots)}
                  </StatValue>
                </TeamRow>
                <TeamRow>
                  <StatLabel>Number of attacks</StatLabel>
                  <StatValue>{playerTeamStats.numberOfAttacks}</StatValue>
                </TeamRow>
                <TeamRow accent>
                  <StatLabel>Attack success</StatLabel>
                  <StatValue>
                    {percentage0(
                      playerTeamStats.attackGoals /
                        playerTeamStats.numberOfAttacks
                    )}
                  </StatValue>
                </TeamRow>
                <TeamRow>
                  <StatLabel>Number of defences</StatLabel>
                  <StatValue>{playerTeamStats.numberOfDefences}</StatValue>
                </TeamRow>
                <TeamRow accent>
                  <StatLabel>Defence success</StatLabel>
                  <StatValue>
                    {percentage0(
                      1 -
                        playerTeamStats.defenceGoals /
                          playerTeamStats.numberOfDefences
                    )}
                  </StatValue>
                </TeamRow>
              </TeamTable>
            );
          })}

          <ButtonsRow>
            {player.totalShots > 0 && (
              <Link
                to={`/playlist?playerName=${playerUrl}&domain=player&playlist=shots`}
                style={{ textDecoration: "none" }}
              >
                <MetaButton>
                  <ButtonText>Play all shots</ButtonText>
                  <IconWrapper size={30}>
                    <PlaylistIcon />
                  </IconWrapper>
                </MetaButton>
              </Link>
            )}
            {player.totalGoals > 0 && (
              <Link
                to={`/playlist?playerName=${playerUrl}&domain=player&playlist=goals`}
                style={{ textDecoration: "none" }}
              >
                <MetaButton>
                  <ButtonText>Play all goals</ButtonText>
                  <IconWrapper size={30}>
                    <PlaylistIcon />
                  </IconWrapper>
                </MetaButton>
              </Link>
            )}
          </ButtonsRow>
          {user?.accountId === "auth0|607005944eafbd006df3838a___" && (
            <ButtonsRow>
              {player.totalGoals > 0 && (
                <Link
                  to={`/createVideo?domain=player&playerUrl=${playerUrl}`}
                  style={{ textDecoration: "none" }}
                >
                  <MetaButton>
                    <ButtonText>Create custom video</ButtonText>
                    <IconWrapper size={30}>
                      <CameraIcon />
                    </IconWrapper>
                  </MetaButton>
                </Link>
              )}
            </ButtonsRow>
          )}

          <Section>
            <SectionTitle>Matches</SectionTitle>
            {matches
              .reduce((acc, val) => {
                return acc.includes(val.competitionId)
                  ? acc
                  : [...acc, val.competitionId];
              }, [])
              .map((competitionId) => {
                return (
                  <PlayerCompetitionMatches
                    key={competitionId}
                    competition={competitions.find(
                      (c) => c.competitionId === competitionId
                    )}
                    actions={actions}
                    teams={teams}
                    matches={matches.filter(
                      (m) => m.competitionId === competitionId
                    )}
                    player={player}
                  />
                );
              })}
          </Section>
        </InnerContainer>
      )}
    </Container>
  );
};

export default Player;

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

const ErrorMessage = styled.div`
  display: flex;
  width: 100%;
  height: 60px;
  margin-top: 100px;
  justify-content: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  opacity: 0.7;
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

const StatValue = styled.div`
  display: flex;
  flex-direction: column;
  width: 50%;
  text-align: right;
`;

const StatLabel = styled.div`
  display: flex;
  flex-direction: column;
  width: 50%;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  text-decoration: none;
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
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
`;

const ButtonsRow = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  margin: 10px auto 5px auto;
  width: 100%;
`;

const PlayerHeader = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  margin: 20px auto 5px auto;
  position: relative;
  align-items: center;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
`;

const SectionTitle = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  margin: 5px auto 5px auto;
  font-size: 22px;
`;

const TeamTable = styled.div`
  display: flex;
  flex-direction: column;
  margin: 10px auto 5px auto;
  width: 100%;
  background-color: ${(props) => props.theme.colours.buttonBackground};
`;

const TeamTableHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  color: white;
  background-color: ${(props) => props.theme.colours.navbarBackground};
  padding: 5px;
  border-radius: 0;
`;

const TeamName = styled.div`
  display: flex;
  align-items: center;
  margin-right: auto;
  margin-left: 5px;
`;

const TeamRow = styled.div`
  display: flex;
  align-items: center;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 10px;
  min-height: 40px;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const IKFLink = styled(Link)`
  display: flex;
  align-items: center;
  text-decoration: none;
  outline: none;
  cursor: pointer;
  color: ${(props) => props.theme.colours.mainColour};
  opacity: 0.8;
  border: 1px solid transparent;
  padding: 5px;
  margin-left: auto;
  border-radius: 5px;
  &:hover {
    opacity: 1;
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  }
`;

const IKFLinkText = styled.div`
  display: flex;
  margin-left: 5px;
`;

const PlayerName = styled.div`
  display: flex;
  font-size: 30px;
`;

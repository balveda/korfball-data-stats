import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { Audio } from "react-loader-spinner";

import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import SpriteIcon from "../common/SpriteIcon";
import IconWrapper from "components/common/IconWrapper";
import useFetch from "../../hooks/useFetch";

import { getStatsFromMatchesStats } from "../../utils/commentaryHelperFunctions";

import { formatPlayerPitchTimeShort } from "utils/formatText";

const CommentaryCompetitionPlayersList = ({
  teams,
  competition,
  selectedTeamId,
}) => {
  const [numberOfPlayersToShow, setNumberOfPlayersToShow] = useState(10);
  const [players, setPlayers] = useState();
  const apiUrl = `/api/competitions/competition-players/${competition.competitionId}`;
  const { response } = useFetch(apiUrl);

  useEffect(() => {
    if (response && !players) {
      setPlayers(
        response.players.map((p) => {
          const { numberOfMatches, goals, timeOnPitch } =
            getStatsFromMatchesStats({
              matchesStats: p.matchesStats.filter(
                (m) => m.competitionId === competition.competitionId
              ),
            });
          p.teamId = p.matchesStats.reduce((acc, val) => {
            return val.competitionId === competition.competitionId
              ? val.teamId
              : acc;
          }, null);
          p.numberOfMatches = numberOfMatches;
          p.goals = goals;
          p.timeOnPitch = timeOnPitch;
          return p;
        })
      );
    }
  }, [competition.competitionId, players, response]);

  const handleShowMorePlayers = () => {
    setNumberOfPlayersToShow(99999);
  };

  if (!players) {
    return (
      <Container>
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
      </Container>
    );
  }

  const displayPlayers = players
    ? players
        .filter((p) => (selectedTeamId ? p.teamId === selectedTeamId : true))
        .sort((a, b) => (b.goals > a.goals ? 1 : -1))
    : [];

  return (
    <Container>
      <Row>
        <NumberOfMatchesDiv>M</NumberOfMatchesDiv>
        <GoalsDiv>G</GoalsDiv>
        <TimeDiv header={true}>H:MM</TimeDiv>
      </Row>
      {displayPlayers.slice(0, numberOfPlayersToShow).map((player, index) => {
        const team = teams.find((t) => t.teamId === player.teamId);
        if (!team) return <Row></Row>;
        return (
          <Row accent={index % 2 === 0} key={player.playerId}>
            <PlayerSection>
              <SpriteIcon item={team} height={16} />

              <PlayerName
                to={`/wkPlayer/${player.playerUrl}/${competition.competitionId}`}
              >
                {player.playerName}
              </PlayerName>
            </PlayerSection>
            <NumberOfMatchesDiv>{player.numberOfMatches}</NumberOfMatchesDiv>
            <GoalsDiv>{`${player.goals}`}</GoalsDiv>
            <TimeDiv>{formatPlayerPitchTimeShort(player.timeOnPitch)}</TimeDiv>
          </Row>
        );
      })}
      {numberOfPlayersToShow < displayPlayers.length && (
        <Row>
          <ShowMoreWrapper onClick={() => handleShowMorePlayers()}>
            <ShowMoreText>show all</ShowMoreText>
            <IconWrapper size={22} clickable>
              <MoreIcon />
            </IconWrapper>
          </ShowMoreWrapper>
        </Row>
      )}
    </Container>
  );
};

export default CommentaryCompetitionPlayersList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
  position: relative;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  }
`;

const PlayerSection = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  overflow: hidden;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  padding: 10px;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
`;

const PlayerName = styled(Link)`
  align-items: center;
  margin-right: auto;
  text-decoration: none;
  color: ${(props) => props.theme.colours.mainColour};
  text-wrap: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  padding-left: 5px;
`;

const NumberOfMatchesDiv = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const GoalsDiv = styled.div`
  display: flex;
  align-items: center;
  width: ${(props) => props.theme.commentary.fontSizes.text1}px;
  justify-content: right;
  margin-left: 5px;
`;

const TimeDiv = styled.div`
  display: flex;
  align-items: center;
  width: ${(props) => props.theme.commentary.fontSizes.text1 * 2}px;
  justify-content: flex-end;
  margin-left: 5px;
  font-size: ${(props) =>
    props.header
      ? `${props.theme.commentary.fontSizes.text9}px`
      : `${props.theme.commentary.fontSizes.text8}px`};
`;

const ShowMoreWrapper = styled.div`
  display: flex;
  align-items: center;
  padding: 5px;
  min-height: 40px;
  margin: 0 auto;
  justify-content: center;
  cursor: pointer;
`;

const ShowMoreText = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

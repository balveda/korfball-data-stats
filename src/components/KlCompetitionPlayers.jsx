import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { Audio } from "react-loader-spinner";

import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import SpriteIcon from "./common/SpriteIcon";
import IconWrapper from "./common/IconWrapper";
import useFetch from "../hooks/useFetch";

import { getStatsFromKlMatchesStats } from "../utils/klPlayersFunctions";

import { klPlayerCompetitionStatTypeObjects } from "data/klStatTypeObjects";

import GenderFilter from "./common/GenderFilter";

const KlCompetitionPlayers = ({ teams, competition, selectedTeamId }) => {
  const [numberOfPlayersToShow, setNumberOfPlayersToShow] = useState(16);
  const [players, setPlayers] = useState();
  const [currentGenderFilter, setCurrentGenderFilter] = useState();
  const apiUrl = `/api/kl-data/kl-competition-players/${competition.competitionId}`;
  const { response } = useFetch(apiUrl);

  useEffect(() => {
    if (response && !players) {
      setPlayers(
        response.players.map((p) => {
          const matchesStats = p.matchesStats.filter(
            (m) => m.competitionId === competition.competitionId
          );
          Object.assign(
            p,
            getStatsFromKlMatchesStats({
              matchesStats,
            })
          );
          p.teamId = matchesStats.length ? matchesStats[0].teamId : null;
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
        .filter(
          (p) => !currentGenderFilter || p.playerGender === currentGenderFilter
        )
        .filter((p) => (selectedTeamId ? p.teamId === selectedTeamId : true))
        .sort((a, b) => (b.goals > a.goals ? 1 : -1))
    : [];

  const handleSetGenderFilter = (gender) => {
    setCurrentGenderFilter(gender === currentGenderFilter ? null : gender);
  };

  return (
    <Container>
      <HeaderRow>
        <GenderFilter
          currentGenderFilter={currentGenderFilter}
          handleSetGenderFilter={handleSetGenderFilter}
        />
      </HeaderRow>
      <HeaderRow>
        <StatsSection>
          {klPlayerCompetitionStatTypeObjects
            .filter((s) => !s.inlineStat)
            .map((obj) => {
              return (
                <StatValue width={obj.valueWidth} key={obj.statType}>
                  {obj.tableLabel}
                </StatValue>
              );
            })}
        </StatsSection>
      </HeaderRow>
      {displayPlayers.slice(0, numberOfPlayersToShow).map((player, index) => {
        const team = teams.find((t) => t.teamId === player.teamId);

        if (!team) {
          return <Row key={player.playerName}>{player.playerName}</Row>;
        }
        return (
          <Row accent={index % 2 === 0} key={player.playerId}>
            <PlayerSection>
              <SpriteIcon item={team} height={22} />
              <PlayerName>{player.playerName}</PlayerName>
            </PlayerSection>
            <StatsSection>
              {klPlayerCompetitionStatTypeObjects
                .filter((s) => s.inlineStat)
                .map((obj) => {
                  let value;
                  switch (obj.statType) {
                    case "openGoalsAndPercentage": {
                      value = obj.format(
                        player.openGoals,
                        player.openPercentage
                      );
                      break;
                    }
                    case "freePassGoalsAndPercentage": {
                      value = obj.format(
                        player.freePassGoals,
                        player.freePassPercentage
                      );
                      break;
                    }
                    case "penaltyPassGoalsAndPercentage": {
                      value = obj.format(
                        player.penaltyGoals,
                        player.penaltyPercentage
                      );
                      break;
                    }
                    default:
                  }
                  return (
                    <InlineStatWrapper
                      width={obj.valueWidth}
                      key={obj.statType}
                    >
                      <InlineStatLabel>{`${obj.statLabel}`}</InlineStatLabel>
                      <InlineStatValue>{`${value}`}</InlineStatValue>
                    </InlineStatWrapper>
                  );
                })}
              {klPlayerCompetitionStatTypeObjects
                .filter((s) => !s.inlineStat)
                .map((obj) => {
                  return (
                    <StatValue width={obj.valueWidth} key={obj.statType}>
                      {obj.format(player[obj.statType])}
                    </StatValue>
                  );
                })}
            </StatsSection>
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

export default KlCompetitionPlayers;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  position: relative;
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  padding: 5px 10px;
  font-size: 12px;
  text-transform: uppercase;
`;

const StatValue = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
  justify-content: center;
`;

const InlineStatWrapper = styled.div`
  display: none;
  align-items: center;
  justify-content: space-between;
  width: ${(props) => props.width}px;
  margin: 0 5px;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const InlineStatLabel = styled.div`
  display: flex;
  font-size: 12px;
  opacity: 0.7;
  text-transform: uppercase;
`;

const InlineStatValue = styled.div`
  display: flex;
  font-size: 12px;
  opacity: 0.95;
`;

const PlayerSection = styled.div`
  display: flex;
  align-items: center;
`;

const StatsSection = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  padding: 7px 10px;
  background-color: ${(props) =>
    props.accent ? props.theme.colours.rowBackgroundAccent : null};
`;

const PlayerName = styled.div`
  display: flex;
  align-items: center;
  margin-right: auto;
  margin-left: 10px;
  text-decoration: none;
  color: ${(props) => props.theme.colours.mainColour};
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

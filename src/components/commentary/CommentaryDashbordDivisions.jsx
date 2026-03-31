import React, { useState } from "react";
import styled from "styled-components";
import Switch from "react-switch";

import CommentaryDashboardDivision from "./CommentaryDashboardDivision";

import { getPlayerDataFromActionsAndPhase } from "../../utils/commentaryHelperFunctions";

const CommentaryDashboardDivisions = ({
  teams: rawTeams,
  dashboardElement,
  actions,
  players,
  match,
  handleShowPlayer,
  wkData,
}) => {
  const [showPlayersInDivision, setShowPlayersInDivision] = useState(false);
  const teams = dashboardElement.functions.getDivisionGoalsAndMatchTime({
    teams: rawTeams,
    actions,
    players,
  });

  players.map((player) => {
    const firstAttackData = actions.length
      ? getPlayerDataFromActionsAndPhase({
          actions,
          phase: 0,
          playerId: player.playerId,
        })
      : player.position === "A"
      ? { goals: 0, matchTime: 0, onPitch: true }
      : { goals: 0, matchTime: 0, onPitch: false };
    if (
      firstAttackData.matchTime ||
      firstAttackData.onPitch ||
      firstAttackData.goals
    ) {
      player.firstAttackData = firstAttackData;
    }
    const firstDefenceData = actions.length
      ? getPlayerDataFromActionsAndPhase({
          actions,
          phase: 1,
          playerId: player.playerId,
        })
      : player.position === "D"
      ? { goals: 0, matchTime: 0, onPitch: true }
      : { goals: 0, matchTime: 0, onPitch: false };
    if (
      firstDefenceData.matchTime ||
      firstDefenceData.onPitch ||
      firstDefenceData.goals
    ) {
      player.firstDefenceData = firstDefenceData;
    }
    return player;
  });

  const homeTeam = teams.find((t) => t.teamId === match.homeTeamId);
  const awayTeam = teams.find((t) => t.teamId === match.awayTeamId);
  const divisionObjects = [
    {
      team: homeTeam,
      teamId: homeTeam.teamId,
      matchTime: homeTeam.firstAttackMatchTime,
      goals: homeTeam.firstAttackGoals,
      phase: 0,
      functions: {
        getTitle({ phase, phaseFromActions }) {
          return phase === 0
            ? phaseFromActions === 0
              ? "Attack"
              : "Defence"
            : phaseFromActions === 0
            ? "Defence"
            : "Attack";
        },
      },
      label: "homeFirstAttack",
    },
    {
      team: awayTeam,
      teamId: awayTeam.teamId,
      matchTime: awayTeam.firstDefenceMatchTime,
      goals: awayTeam.firstDefenceGoals,
      phase: 1,
      subDivision: false,
      functions: {
        getTitle({ phase, phaseFromActions }) {
          return phase === 1
            ? phaseFromActions === 0
              ? "Defence"
              : "Attack"
            : phaseFromActions === 0
            ? "Attack"
            : "Defence";
        },
      },
      label: "awayFirstDefence",
    },
    {
      team: homeTeam,
      teamId: homeTeam.teamId,
      matchTime: homeTeam.firstDefenceMatchTime,
      goals: homeTeam.firstDefenceGoals,
      phase: 1,
      subDivision: false,
      functions: {
        getTitle({ phase, phaseFromActions }) {
          return phase === 1
            ? phaseFromActions === 0
              ? "Defence"
              : "Attack"
            : phaseFromActions === 0
            ? "Defence"
            : "Attack";
        },
      },
      label: "homeFirstDefence",
    },
    {
      team: awayTeam,
      teamId: awayTeam.teamId,
      matchTime: awayTeam.firstAttackMatchTime,
      goals: awayTeam.firstAttackGoals,
      phase: 0,
      subDivision: false,
      functions: {
        getTitle({ phase, phaseFromActions }) {
          return phase === 0
            ? phaseFromActions === 0
              ? "Attack"
              : "Defence"
            : phaseFromActions === 0
            ? "Defence"
            : "Attack";
        },
      },
      label: "awayFirstAttack",
    },
  ];

  const subDivisionObjects = [
    {
      subDivision: true,
      team: homeTeam,
      teamId: homeTeam.teamId,
      title: "Subs",
      label: "homeSub",
    },
    {
      subDivision: true,
      team: awayTeam,
      teamId: awayTeam.teamId,
      title: "Subs",
      label: "awaySub",
    },
  ];

  const displayDivisionObjects = showPlayersInDivision
    ? divisionObjects
    : [...divisionObjects, ...subDivisionObjects];

  return (
    <Container>
      <HeaderRow>
        <Text>Goals shown were scored by player in that division</Text>
        <ToggleSection>
          <ToggleText>Show players in division</ToggleText>
          <ToggleSwitch
            height={20}
            width={40}
            checkedIcon={true}
            onChange={(state) => {
              setShowPlayersInDivision(state);
            }}
            checked={showPlayersInDivision}
          />
        </ToggleSection>
      </HeaderRow>

      {displayDivisionObjects.map((divisionObject, index) => {
        return (
          <CommentaryDashboardDivision
            divisionObject={divisionObject}
            key={index}
            players={players}
            actions={actions}
            showPlayersInDivision={showPlayersInDivision}
            handleShowPlayer={handleShowPlayer}
            wkData={wkData}
          />
        );
      })}
    </Container>
  );
};

export default CommentaryDashboardDivisions;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
    flex-direction: row;
    flex-wrap: wrap;
  }
`;

const ToggleSection = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 5px 0;
  width: 100%;
  @media (${(props) => props.theme.device.tablet}) {
    width: 50%;
  }
`;

const HeaderRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  flex-wrap: wrap;
  padding: 10px;
  flex-direction: column;
  justify-content: flex-start;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const ToggleText = styled.div`
  display: flex;
`;

const ToggleSwitch = styled(Switch)`
  display: flex;
  margin-left: 10px;
`;

const Text = styled.div`
  display: flex;
  padding: 5px 0;
  width: 100%;
  @media (${(props) => props.theme.device.tablet}) {
    width: 50%;
  }
`;

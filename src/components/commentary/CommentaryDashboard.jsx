import React, { useState } from "react";
import styled from "styled-components";

import CommentaryDashboardElements from "./CommentaryDashboardElements";

const CommentaryDashboard = ({
  actions,
  handleShowPlayer,
  match,
  players,
  teams,
  wkData,
  commentaryData,
  matchPeriods,
}) => {
  const [dashboardElements, setDashboardElements] = useState([
    {
      elementId: "biggestLeadOfMatch",
      functions: {
        getBiggestLeadData({ actions, match }) {
          let biggestLead = 0;
          let actionThatGiveBiggestLead = null;
          let homeScore = 0;
          let awayScore = 0;
          let biggestLeadHomeScore = 0;
          let biggestLeadAwayScore = 0;
          actions
            .filter((a) => a.type === "score")
            .forEach((action) => {
              if (action.teamId === match.homeTeamId) {
                homeScore++;
              }
              if (action.teamId === match.awayTeamId) {
                awayScore++;
              }
              if (Math.abs(homeScore - awayScore) > biggestLead) {
                biggestLead = Math.abs(homeScore - awayScore);
                actionThatGiveBiggestLead = action;
                biggestLeadHomeScore = homeScore;
                biggestLeadAwayScore = awayScore;
              }
            });
          return {
            biggestLead,
            teamId: actionThatGiveBiggestLead?.teamId,
            homeScore: biggestLeadHomeScore,
            awayScore: biggestLeadAwayScore,
            matchTime:
              actionThatGiveBiggestLead?.time * 60 +
              actionThatGiveBiggestLead?.second,
          };
        },
      },
      visible: actions.find((a) => a.type === "score"),
    },
    {
      elementId: "leadingTeamChart",
      visible:
        actions.reduce((acc, val) => {
          return val.type === "score" ? acc + 1 : acc;
        }, 0) > 0,
    },
    {
      elementId: "percentageMaleGoals",
      functions: {
        getMaleFemaleGoalsData({ actions, players, teams }) {
          teams.map((team) => {
            const malePlayerIds = players
              .filter(
                (p) => p.teamId === team.teamId && p.playerGender === "male"
              )
              .map((p) => p.playerId);
            team.maleGoals = actions
              .filter((a) => a.teamId === team.teamId)
              .reduce((acc, val) => {
                return malePlayerIds.includes(val.playerId) ? acc + 1 : acc;
              }, 0);
            team.femaleGoals =
              actions
                .filter((a) => a.teamId === team.teamId)
                .reduce((acc, val) => {
                  return val.type === "score" ? acc + 1 : acc;
                }, 0) - team.maleGoals;
            return team;
          });
          return teams;
        },
      },
      visible: actions.find((a) => a.type === "score"),
    },
    {
      elementId: "subsSection",
      functions: {
        getPlayersSubbedIntoOtherEnd({ actions }) {
          const playerInIds = actions.reduce(
            (acc, val) =>
              acc.includes(val.playerInId) ? acc : [...acc, val.playerInId],
            []
          );
          return players
            .filter((p) => playerInIds.includes(p.playerId))
            .map((player) => {
              player.playerPositions = ["A", "D"].includes(player.position)
                ? [player.position]
                : [];
              actions
                .filter((a) => a.playerInId === player.playerId)
                .forEach((action) => {
                  if (player.playerPositions.length) {
                    if (
                      player.playerPositions[
                        player.playerPositions.length - 1
                      ] !== action.subIntoDivision
                    ) {
                      player.playerPositions.push(action.subIntoDivision);
                    }
                  }
                });
              return player;
            })
            .filter((player) => {
              return player.playerPositions.length > 1;
            });
        },
      },
      visible: actions.find((a) => a.type === "substitution"),
    },
    {
      elementId: "divisionsSection",
      functions: {
        getDivisionGoalsAndMatchTime({ actions, teams }) {
          const firstAttackActions = actions.filter((a) => a.phase === 0);
          const firstDefenceActions = actions.filter((a) => a.phase === 1);
          const phaseZeroTime = actions.length
            ? firstAttackActions.reduce((acc, val) => {
                return acc + val.actionDuration;
              }, 0)
            : 0;
          const phaseOneTime = actions.length
            ? firstDefenceActions.reduce((acc, val) => {
                return acc + val.actionDuration;
              }, 0)
            : 0;

          teams[0].firstAttackMatchTime = phaseZeroTime;
          teams[0].firstDefenceMatchTime = phaseOneTime;
          teams[1].firstAttackMatchTime = phaseZeroTime;
          teams[1].firstDefenceMatchTime = phaseOneTime;
          teams.map((team) => {
            team.firstAttackGoals = actions.reduce((acc, val) => {
              return val.type === "score" &&
                val.teamId === team.teamId &&
                val.phase === 0
                ? acc + 1
                : acc;
            }, 0);
            team.firstDefenceGoals = actions.reduce((acc, val) => {
              return val.type === "score" &&
                val.teamId === team.teamId &&
                val.phase === 1
                ? acc + 1
                : acc;
            }, 0);
            return team;
          });
          return teams;
        },
      },
      visible: true,
    },
    {
      elementId: "scoreChart",
      visible:
        actions.reduce((acc, val) => {
          return val.type === "score" ? acc + 1 : acc;
        }, 0) > 0,
    },
    {
      elementId: "referees",
      visible: true,
    },
  ]);

  const handleClickDashboardElement = (elementId, newVisible) => {
    setDashboardElements((state) => [
      ...state.map((s) => {
        s.visible = elementId === s.elementId ? newVisible : s.visible;
        return s;
      }),
    ]);
  };

  return (
    <Container>
      {dashboardElements.map((dashboardElement) => {
        return (
          <CommentaryDashboardElements
            key={dashboardElement.elementId}
            dashboardElement={dashboardElement}
            handleClickDashboardElement={handleClickDashboardElement}
            match={wkData.match}
            teams={teams}
            referees={match.referee}
            actions={actions}
            players={players}
            handleShowPlayer={handleShowPlayer}
            wkData={wkData}
            commentaryData={commentaryData}
            matchPeriods={matchPeriods}
          />
        );
      })}
    </Container>
  );
};
export default CommentaryDashboard;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-bottom: 2px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
  padding-right: 5px;
`;

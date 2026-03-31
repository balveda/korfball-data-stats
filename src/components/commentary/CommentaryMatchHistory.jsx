import React, { useState } from "react";
import styled from "styled-components";

import CommentaryMatchHistoryElements from "./CommentaryMatchHistoryElements";

const worldChampionshipCompetitionIds = [29, 62, 89, 109, 119, 156];

const CommentaryMatchHistory = ({
  match,
  teams,
  wkData,
  players,
  handleShowPlayer,
  rankingObjects,
}) => {
  const [historyElements, setHistoryElements] = useState([
    {
      elementId: "teamsWorldRankings",
      title: "Current world rankings",
      visible: true,
      errorMessage: "",
      checkHasData() {
        return true;
      },
      hide() {
        return (
          !teams[0].seniorInternationalTeam || !teams[1].seniorInternationalTeam
        );
      },
    },
    {
      elementId: "teamLineUpsAnalysis",
      title: "Team line ups",
      visible: true,
      errorMessage: "Team analysis is not available yet",
      checkHasData({ players }) {
        return players.length;
      },
      hide() {
        return players.length === 0;
      },
    },
    {
      elementId: "squads",
      title: "Squads",
      visible: true,
      errorMessage: "",
      checkHasData({ wkPlayers }) {
        return wkPlayers.length;
      },
      hide() {
        return players.length;
      },
    },
    {
      elementId: "worldChampionshipRecord",
      title: "World Championships record",
      visible: true,
      errorMessage:
        "Neither team has appeared in the World Championships before",
      checkHasData() {
        return worldChampionshipCompetitionIds.includes(
          wkData.match.competitionId
        );
      },
      hide() {
        return !worldChampionshipCompetitionIds.includes(
          wkData.match.competitionId
        );
      },
    },
    {
      elementId: "headToHeadRecord",
      title: "Head to head record",
      visible: true,
      errorMessage: "The teams have not played each other before",
      checkHasData({ headToHeadMatches }) {
        return headToHeadMatches.length;
      },
    },
    {
      elementId: "headToHeadMatches",
      title: "Head to head matches",
      visible: true,
      checkHasData({ headToHeadMatches }) {
        return headToHeadMatches.length;
      },
    },
  ]);

  const handleClickHistoryElement = (elementId, newVisible) => {
    setHistoryElements((state) => [
      ...state.map((s) => {
        s.visible = elementId === s.elementId ? newVisible : s.visible;
        return s;
      }),
    ]);
  };

  return (
    <Container>
      {historyElements
        .filter((element) => {
          return element.hide ? !element.hide() : true;
        })
        .map((historyElement) => {
          return (
            <CommentaryMatchHistoryElements
              key={historyElement.elementId}
              historyElement={historyElement}
              handleClickHistoryElement={handleClickHistoryElement}
              match={match}
              teams={teams}
              wkData={wkData}
              players={players}
              handleShowPlayer={handleShowPlayer}
              rankingObjects={rankingObjects}
            />
          );
        })}
    </Container>
  );
};
export default CommentaryMatchHistory;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-bottom: 2px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

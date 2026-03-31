import React from "react";
import styled from "styled-components";

import CompetitionTeamsList from "./CompetitionTeamsList";

const CompetitionRankings = ({ teams, competition }) => {
  const { competitionRanking } = competition;
  const teamIds = competitionRanking.map((t) => t.team_id);
  teams.sort(function (a, b) {
    return teamIds.indexOf(a.teamId) - teamIds.indexOf(b.teamId);
  });
  teams.map((team) => {
    const rankingObject = competitionRanking.find(
      (t) => t.team_id === team.teamId
    );

    if (rankingObject) {
      const { games, points, score_a, score_b } = rankingObject;
      let ranking = rankingObject.ranking;
      if (competition.competitionId === 156 && team.teamId === 58) {
        ranking = 2;
      }
      team.ranking = ranking;
      team.matches = games;
      team.points = points;
      team.goalsFor = score_a;
      team.goalsAgainst = score_b;
    }

    return team;
  });
  return (
    <Container>
      <CompetitionTeamsList teams={teams} showGoals={true} />
    </Container>
  );
};

export default CompetitionRankings;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-top: 10px;
`;

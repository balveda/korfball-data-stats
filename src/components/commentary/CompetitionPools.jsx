import React from "react";
import styled from "styled-components";

import CompetitionTeamsList from "./CompetitionTeamsList";

const CompetitionPools = ({ teams, competition }) => {
  const { poolRanking } = competition;
  const poolIds = poolRanking.reduce((acc, val) => {
    return acc.includes(val.pool_id) ? acc : [...acc, val.pool_id];
  }, []);

  return (
    <Container>
      {poolIds.map((poolId) => {
        const poolObjects = poolRanking.filter((p) => p.pool_id === poolId);
        const poolTeams = teams.filter((t) =>
          poolObjects.map((p) => p.team_id).includes(t.teamId)
        );
        poolTeams.map((team) => {
          const poolObject = poolObjects.find(
            (p) => p.team_id === team.teamId && p.pool_id === poolId
          );
          const { ranking, points } = poolObject;
          team.ranking = ranking;
          team.points = points;
          return team;
        });
        poolTeams.sort((a, b) => (a.ranking > b.ranking ? 1 : -1));
        return (
          <PoolWrapper key={poolId}>
            <CompetitionTeamsList
              teams={poolTeams}
              title={poolObjects[0].title}
            />
          </PoolWrapper>
        );
      })}
    </Container>
  );
};

export default CompetitionPools;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: space-around;
  }
  padding-top: 10px;
`;

const PoolWrapper = styled.div`
  display: flex;
  width: 100%;
  padding: 10px;
  @media (${(props) => props.theme.device.tablet}) {
    width: 40%;
  }
`;

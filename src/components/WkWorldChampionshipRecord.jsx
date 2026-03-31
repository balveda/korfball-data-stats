import React from "react";
import styled from "styled-components";

import { TeamToken } from "./common/Tokens";
import { createOrdinal } from "utils/formatText";

const WkWorldChampionshipRecord = ({ rankingObjects, teams, match }) => {
  const recordTeams = [
    teams.find((t) => t.teamId === match.homeTeamId),
    teams.find((t) => t.teamId === match.awayTeamId),
  ];
  return (
    <Container>
      {recordTeams.map((team) => {
        const teamRankingObjects = rankingObjects.filter((r) =>
          [r.teamId, r.team_id].includes(team.teamId)
        );
        const medalObjects = teamRankingObjects
          .filter((r) => r.ranking < 4)
          .map((r) => {
            switch (r.ranking) {
              case 1:
                return "gold";
              case 2:
                return "silver";
              case 3:
                return "#CD7F32";
              default:
                return null;
            }
          });
        return (
          <Container key={team.teamId}>
            <Row>
              <TeamToken team={team} showFullName />
              {medalObjects.length > 0 && (
                <>
                  <MedalsLabel>Medals</MedalsLabel>
                  {medalObjects.map((m, i) => {
                    return <MedalToken key={`${m}${i}`} colour={m} />;
                  })}
                </>
              )}
            </Row>

            <Row>
              {teamRankingObjects.length > 0
                ? teamRankingObjects.map((ranking) => {
                    return (
                      <YearWrapper key={ranking.year}>
                        <YearLabel>{ranking.year}</YearLabel>
                        <YearData>{createOrdinal(ranking.ranking)}</YearData>
                      </YearWrapper>
                    );
                  })
                : `First time playing in the World Championships`}
            </Row>
          </Container>
        );
      })}
    </Container>
  );
};

export default WkWorldChampionshipRecord;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  align-items: center;
  padding: 5px;
`;

const YearWrapper = styled.div`
  display: flex;
  margin-right: 4px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
`;

const YearLabel = styled.div`
  display: flex;
  margin: 0 3px;
  opacity: 0.8;
`;

const MedalsLabel = styled.div`
  display: flex;
  margin: 0 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  text-transform: uppercase;
`;

const YearData = styled.div`
  display: flex;
  margin: 0 3px;
`;

const MedalToken = styled.div`
  display: flex;
  height: 20px;
  width: 20px;
  border-radius: 50%;
  background-color: ${(props) => props.colour};
  margin: 0 3px;
`;

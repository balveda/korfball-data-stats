import React from "react";
import styled from "styled-components";
import LineChart from "components/LineChart";

const ScoreChart = ({ lastAction, match, actions, teams }) => {
  const chartData = [];
  Array.from(Array(lastAction ? lastAction.totalScore : 0).keys()).forEach(
    (totalScore) => {
      const action = actions.find((a) => a.totalScore === totalScore);
      if (action) {
        chartData.push({
          dataType: "score",
          teamId: match.homeTeamId,
          x: action.matchTimeSeconds,
          y: action.homeScore,
          matchPeriod: action.matchPeriod,
          matchTimeInPeriod: action.matchTimeInPeriod,
        });
        chartData.push({
          dataType: "score",
          teamId: match.awayTeamId,
          x: action.matchTimeSeconds,
          y: action.awayScore,
          matchPeriod: action.matchPeriod,
          matchTimeInPeriod: action.matchTimeInPeriod,
        });
      }
    }
  );

  if (lastAction) {
    chartData.push({
      dataType: "score",
      teamId: match.homeTeamId,
      x: lastAction.matchTimeSeconds,
      y: lastAction.homeScore,
      matchPeriod: lastAction.matchPeriod,
      matchTimeInPeriod: lastAction.matchTimeInPeriod,
    });
    chartData.push({
      dataType: "score",
      teamId: match.awayTeamId,
      x: lastAction.matchTimeSeconds,
      y: lastAction.awayScore,
      matchPeriod: lastAction.matchPeriod,
      matchTimeInPeriod: lastAction.matchTimeInPeriod,
    });
  }

  return (
    <Container>
      <LineChart
        chart={{
          data: [
            {
              plotData: [
                ...chartData.filter((t) => t.teamId === match.homeTeamId),
              ],
            },
            {
              plotData: [
                ...chartData.filter((t) => t.teamId === match.awayTeamId),
              ],
            },
          ],
          legendPosition: "bottom-right",
          statType: "score",
          title: "Score line",
          xAxisLabel: "match time",
          xFormat: (d) => d,
          yAxisLabel: "goals",
          yFormat: (d) => d,
        }}
        teams={teams}
        curveType="step"
        yAxisValueType="integer"
        chartMinWidth={null}
        colours={teams.map((t) => t.colour)}
      />
    </Container>
  );
};

export default ScoreChart;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 400px;
  padding: 10px;
  margin: 10px 10px 30px 10px;
  background-color: ${(props) => props.theme.colours.mainAccentBackground};
`;

import React, { useEffect, useRef, useLayoutEffect } from "react";
import styled from "styled-components";
import * as d3 from "d3";

import verticalTeamsExplorer from "./verticalTeamsExplorer";
import useResizeObserver from "../hooks/useResizeObserver";

const TeamsExplorerChart = ({
  teams,
  currentDataAttribute,
  charts,
  onTeamHovered,
  setSelectedTeam,
  leagues,
  selectedTeam,
}) => {
  const teamsExplorerChartRef = useRef();
  const chartDivRef = useRef();
  const dimensions = useResizeObserver(chartDivRef);

  useEffect(() => {
    if (!teamsExplorerChartRef.current && teams && dimensions) {
      const chartInstance = verticalTeamsExplorer(
        charts[0],
        onTeamHovered,
        setSelectedTeam
      )
        .data(teams)
        .setDimensions(dimensions)
        .showTeamRanking(
          teams.reduce((acc, val) => {
            return !val.ranking ? false : acc;
          }, true)
        )
        .selectedTeam(selectedTeam)
        .dataAttribute(currentDataAttribute);

      d3.select("#teamsExplorer").call(chartInstance);
      teamsExplorerChartRef.current = chartInstance;
    }
  }, [
    charts,
    currentDataAttribute,
    dimensions,
    onTeamHovered,
    selectedTeam,
    setSelectedTeam,
    teams,
  ]);

  useLayoutEffect(() => {
    if (teamsExplorerChartRef.current && dimensions) {
      const activeLeagueIds = leagues
        .filter((l) => l.active)
        .map((l) => l.leagueId);

      teamsExplorerChartRef.current
        .setDimensions(dimensions)
        .dataAttribute(currentDataAttribute)
        .selectedTeam(selectedTeam)
        .data(teams.filter((t) => activeLeagueIds.includes(t.leagueId)));
    }
  }, [currentDataAttribute, dimensions, leagues, selectedTeam, teams]);

  return (
    <Container>
      {teams &&
        charts.map((chart) => {
          return (
            <ChartDiv
              id="teamsExplorer"
              ref={chartDivRef}
              key={`${chart.chartId}`}
            />
          );
        })}
    </Container>
  );
};

export default TeamsExplorerChart;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  margin: 0 auto;
  width: 100%;
  color: white;
  height: 100%;
`;

const ChartDiv = styled.div`
  width: 100%;
  display: inline-block;
  padding-left: 10px;
  margin-top: 10px;
  color: white;
  height: 100%;
`;

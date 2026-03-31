import React, { useEffect, useRef, useLayoutEffect } from "react";
import styled from "styled-components";
import * as d3 from "d3";
import useResizeObserver from "../hooks/useResizeObserver";

import scatterPlayersExplorer from "./scatterPlayersExplorer";
import HistogramFilterChart from "./HistogramFilterChart";
import PlayerTooltip from "./ChartPlayerTooltip";

import {
  playersScatterPlotConfig,
  playersHistogramConfig,
} from "../data/chartsConfig";

const PlayersExplorerChart = ({
  charts,
  players,
  dataAttributeX,
  dataAttributeY,
  onPlayerHovered,
  leagues,
  selectedPlayer,
  setSelectedPlayer,
  hoveredPlayer,
  competitions,
  teams,
  filteredPlayers,
  handleUpdateRangeFilters,
  hoveredGender,
}) => {
  const playersExplorerChartRef = useRef();
  const chartDivRef = useRef();
  const dimensions = useResizeObserver(chartDivRef);

  useEffect(() => {
    if (!playersExplorerChartRef.current && players && dimensions) {
      const chartInstance = scatterPlayersExplorer(
        charts[0],
        onPlayerHovered,
        setSelectedPlayer
      )
        .data(filteredPlayers)
        .setDimensions(dimensions)
        .selectedPlayer(selectedPlayer)
        .setDataAttributeX(dataAttributeX)
        .setDataAttributeY(dataAttributeY)
        .scaleFromZero(players.length === filteredPlayers.length);
      d3.select("#playersExplorer").call(chartInstance);
      playersExplorerChartRef.current = chartInstance;
    }
  }, [
    charts,
    dataAttributeX,
    dataAttributeY,
    dimensions,
    filteredPlayers,
    onPlayerHovered,
    players,
    selectedPlayer,
    setSelectedPlayer,
  ]);

  useLayoutEffect(() => {
    if (playersExplorerChartRef.current && dimensions) {
      playersExplorerChartRef.current
        .data(filteredPlayers)
        .setDimensions(dimensions)
        .setDataAttributeX(dataAttributeX)
        .setDataAttributeY(dataAttributeY)
        .selectedPlayer(selectedPlayer)
        .hoveredGender(hoveredGender)
        .scaleFromZero(players.length === filteredPlayers.length);
    }
  }, [
    dataAttributeX,
    dataAttributeY,
    dimensions,
    filteredPlayers,
    hoveredGender,
    players.length,
    selectedPlayer,
  ]);

  return (
    <Container>
      {filteredPlayers &&
        charts.map((chart) => {
          return (
            <ChartDiv
              id="playersExplorer"
              ref={chartDivRef}
              key={`${chart.chartId}`}
              chartObject={[charts[0]]}
            >
              {hoveredPlayer && (
                <PlayerTooltip
                  player={hoveredPlayer}
                  competitions={competitions}
                  teams={teams}
                  dataAttributes={playersScatterPlotConfig.dataAttributes}
                />
              )}
            </ChartDiv>
          );
        })}
      {players && (
        <BrushDiv>
          <HistogramFilterChart
            data={players}
            leagues={leagues}
            dimensions={dimensions}
            handleUpdateRangeFilters={handleUpdateRangeFilters}
            format={(d) => `${parseInt(d * 100, 10)}%`}
            chartConfig={playersHistogramConfig}
            dataAttributes={playersScatterPlotConfig.dataAttributes.filter(
              (d) => d.allowBrushX
            )}
          />
        </BrushDiv>
      )}
    </Container>
  );
};

export default PlayersExplorerChart;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  width: 100%;
  color: white;
  height: 100%;
`;

const ChartDiv = styled.div`
  width: 100%;
  display: inline-block;
  color: white;
  height: 100%;
  position: relative;
`;

const BrushDiv = styled.div`
  display: flex;
  width: 100%;
`;

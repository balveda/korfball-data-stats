import React from "react";
import styled from "styled-components";
import { useUiState } from "../context/UiContext";
import CustomScrollContainer from "./common/CustomScrollContainer";

import LineChart from "./LineChart";

import {
  createChartDataFromAttacks,
  createCharts,
} from "../utils/chartsFunctions";

import { teamsStatTypeObjects } from "../data/statTypeObjects";
import { teamsStatTypeObjects as klTeamStatTypeObjects } from "../data/klStatTypeObjects";

const MultipleMatchCharts = ({
  teams,
  actions,
  chartMinWidth,
  noScroll = false,
  dataType,
}) => {
  const uiState = useUiState();
  const { windowWidth } = uiState;
  const statObjects =
    dataType === "klData" ? klTeamStatTypeObjects : teamsStatTypeObjects;
  const statTypeObjects = statObjects
    .filter((s) => !s.hideChart)
    .map((statTypeObject) => {
      statTypeObject.chartData = createChartDataFromAttacks({
        statTypeObjects: [statTypeObject],
        actions,
        teams,
      });

      return statTypeObject;
    });

  const noCharts = statTypeObjects.reduce((acc, val) => {
    return !acc || val.chartData.length ? false : acc;
  }, true);

  teams.map((team) => {
    team.teamNameShort = team.teamName.toUpperCase().slice(0, 3);
    return team;
  });

  const teamColours = teams.map((t) =>
    t.shotColour
      ? t.shotColour
      : t.colour === "#000000" ||
        t.colour === "black" ||
        t.colour === "#fffff" ||
        t.colour === "white"
      ? t.textColour
      : t.colour
  );

  return (
    <Container windowWidth={windowWidth}>
      {actions.length > 0 && (
        <CustomScrollContainer noScroll={noScroll}>
          <ChartsWrapper>
            {statTypeObjects.map((statTypeObject) => {
              const statType = statTypeObject.statType;
              const chart = createCharts({
                statTypeObjects: [statTypeObject],
                chartsData: statTypeObject.chartData,
                teams,
              })[0];

              if (!chart) return null;
              return (
                <LineChart
                  key={"chart" + statType}
                  chart={chart}
                  colours={teamColours}
                  teams={teams}
                  curveType={statTypeObject.curveType}
                  yAxisValueType={statTypeObject.yAxisValueType}
                  chartMinWidth={chartMinWidth}
                />
              );
            })}
            {noCharts && (
              <NoChartsMessage>charts will appear here</NoChartsMessage>
            )}
          </ChartsWrapper>
        </CustomScrollContainer>
      )}
    </Container>
  );
};

export default MultipleMatchCharts;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  position: relative;
`;

const NoChartsMessage = styled.div`
  color: white;
  padding: 10px;
`;

const ChartsWrapper = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  height: 100%;
  padding-right: 5px;
`;

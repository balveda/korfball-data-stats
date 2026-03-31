import React, { useRef, useEffect, useState } from "react";
import styled from "styled-components";
import {
  select,
  scaleLinear,
  line,
  min,
  max,
  curveStepAfter,
  curveMonotoneX,
  axisBottom,
  axisLeft,
} from "d3";

import SpriteIcon from "./common/SpriteIcon";

const margin = { top: 40, right: 20, bottom: 55, left: 35 };
const xTicks = 10;
const yTicks = 4;

function LineChart({
  chart,
  colours,
  teams,
  curveType,
  yAxisValueType,
  chartMinWidth,
}) {
  const xScaleRef = useRef();
  const yScaleRef = useRef();
  const dimensionsRef = useRef({ width: 0, height: 0 });
  const [tooltipX, setTooltipX] = useState(null);
  const [isMouseOver, setIsMouseOver] = useState(false);

  const { xAxisLabel, yAxisLabel, yFormat, data } = chart;

  const svgRef = useRef();
  const wrapperRef = useRef();

  useEffect(() => {
    const svg = select(svgRef.current);
    const svgContent = svg.select(".content");
    const { width, height } = wrapperRef.current.getBoundingClientRect();
    dimensionsRef.current = { width, height };

    const minX = min(data, (d) => min([...d.plotData.map((c) => c.x)]));
    const maxX = max(data, (d) => max([...d.plotData.map((c) => c.x)]));
    const maxY = max(data, (d) => max([...d.plotData.map((c) => c.y)]));

    const xScale = scaleLinear()
      .domain([minX, maxX])
      .range([margin.left, width - margin.right]);

    xScaleRef.current = xScale;

    const yScale = scaleLinear()
      .nice()
      .domain([0, maxY])
      .range([height - margin.bottom, margin.top]);

    yScaleRef.current = yScale;

    const lineGenerator = line()
      .x((d) => xScale(d.x))
      .y((d) => yScale(d.y))
      .curve(curveType === "step" ? curveStepAfter : curveMonotoneX);

    data.forEach((team, index) => {
      svgContent
        .selectAll(`.teamLine${index}`)
        .data([team.plotData])
        .join("path")
        .attr("class", `teamLine${index}`)
        .attr("stroke-width", 3)
        .attr("stroke", colours[index])
        .attr("fill", "none")
        .attr("d", lineGenerator);
    });

    const maxMatchTime = maxX / 60;

    const xAxis = axisBottom(xScale)
      .tickFormat((d) =>
        maxMatchTime > 2 ? Math.ceil(d / 60) : `${Math.ceil(d)}s`
      )
      .ticks(
        maxMatchTime > xTicks
          ? xTicks
          : maxMatchTime > 2
          ? maxMatchTime
          : xTicks
      );

    svg
      .select(".x-axis")
      .attr("transform", `translate(0, ${height - margin.bottom})`)
      .attr("stroke", "none")
      .call(xAxis);

    const yAxis = axisLeft(yScale)
      .tickFormat((d) => yFormat(d))
      .ticks(yAxisValueType === "integer" && maxY < yTicks ? maxY : yTicks);

    svg
      .select(".y-axis")
      .attr("transform", `translate(${margin.left}, 0)`)
      .attr("stroke", "none")
      .call(yAxis);

    svg
      .select(".x-axis-text")
      .attr("x", `${(width - margin.left - margin.right) / 2}px`)
      .attr("y", `${height - margin.bottom / 3}px`)
      .attr("fill", "white")
      .attr("text-anchor", "start");

    svg
      .select(".y-axis-text")
      .attr("x", `${width / 2}`)
      .attr("y", `${margin.top / 2}px`)
      .attr("fill", "white")
      .attr("text-anchor", "middle");
  }, [colours, curveType, data, yAxisValueType, yFormat]);

  const handleMouseMove = (event) => {
    if (event && xScaleRef.current) {
      const currentTargetRect = event.currentTarget.getBoundingClientRect();
      const event_offsetX = event.pageX - currentTargetRect.left;
      const xValue = xScaleRef.current.invert(event_offsetX);
      if (xValue > 0) {
        setTooltipX(xValue);
      }
    }
  };
  const handleMouseEnter = () => {
    setIsMouseOver(true);
  };

  const handleMouseLeave = () => {
    setIsMouseOver(false);
    setTooltipX(null);
  };

  let tooltipValues = tooltipX
    ? data.map((d) => {
        const value = d.plotData.find((p) => p.x >= tooltipX);
        return value;
      })
    : null;

  if (!tooltipValues || !tooltipValues[0]) {
    tooltipValues = null;
  }

  const topTeamId =
    tooltipValues &&
    Array.isArray(tooltipValues) &&
    tooltipValues.length > 0 &&
    tooltipValues[0] &&
    tooltipValues[1]
      ? tooltipValues[0].y > tooltipValues[1].y
        ? tooltipValues[0].teamId
        : tooltipValues[1].teamId
      : null;

  return (
    <ChartArea
      ref={wrapperRef}
      chartMinWidth={chartMinWidth}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={isMouseOver ? (e) => handleMouseMove(e) : null}
    >
      <PlotSvg ref={svgRef}>
        <g className="content"></g>
        <g className="x-axis" />
        <g className="y-axis" />
        <text className="x-axis-text">{xAxisLabel}</text>
        <text className="y-axis-text">{yAxisLabel}</text>
        <g className="key-0"></g>
        <g className="key-1"></g>
        {tooltipValues && tooltipX && (
          <>
            <line
              x1={xScaleRef.current(tooltipX)}
              y1={yScaleRef.current(
                max([tooltipValues[0].y, tooltipValues[1].y])
              )}
              x2={xScaleRef.current(tooltipX)}
              y2={dimensionsRef.current.height - margin.bottom}
              strokeWidth={2}
              strokeOpacity={0.1}
              stroke={"white"}
            />
            {tooltipValues[0].matchPeriod && (
              <text
                x={
                  xScaleRef.current(tooltipX) +
                  (xScaleRef.current(tooltipX) > dimensionsRef.current.width / 2
                    ? -80
                    : 2)
                }
                y={dimensionsRef.current.height - margin.bottom - 2}
                fill="white"
                opacity={0.3}
              >{`Period: ${tooltipValues[0].matchPeriod} ${Math.floor(
                tooltipValues[0].matchTimeInPeriod / 60
              )}m`}</text>
            )}
          </>
        )}
      </PlotSvg>
      {tooltipValues &&
        tooltipValues.map((tooltipValue) => {
          const team = teams.find((t) => t.teamId === tooltipValue.teamId);
          if (!team) return null;
          const yValue =
            yScaleRef.current(tooltipValue.y) +
            (tooltipValue.teamId === topTeamId ? -30 : 10);
          const xValue =
            xScaleRef.current(tooltipX) +
            (xScaleRef.current(tooltipX) > dimensionsRef.current.width / 2
              ? -70
              : 2);
          return (
            <ToolTipDiv
              className="find"
              key={tooltipValue.teamId}
              top={yValue}
              left={xValue}
            >
              {team && <SpriteIcon item={team} height={18} />}
              {team && (
                <ToolTipText>{`${team.teamNameShort}: ${yFormat(
                  tooltipValue.y
                )}`}</ToolTipText>
              )}
            </ToolTipDiv>
          );
        })}
    </ChartArea>
  );
}

export default LineChart;

const ChartArea = styled.div`
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  display: flex;
  min-width: ${(props) =>
    props.chartMinWidth ? `${props.chartMinWidth}px` : "320px"};
  height: 220px;
  flex-wrap: wrap;
  flex: 1;
  margin: 1px;
  color: white;
  border-radius: 8px;
  margin: 3px;
  position: relative;
  font-size: 14px;
`;

const PlotSvg = styled.svg`
  width: 100%;
  height: 100%;
`;

const ToolTipDiv = styled.div`
  display: flex;
  position: absolute;
  top: ${(props) => props.top}px;
  left: ${(props) => props.left}px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity10};
  background-color: ${(props) => props.theme.colours.blackOpacity80};
  border-radius: 3px;
  z-index: 9999999;
  align-items: center;
  padding: 2px;
`;

const ToolTipText = styled.div`
  display: flex;
  font-size: 12px;
  white-space: nowrap;
  margin-left: 3px;
`;

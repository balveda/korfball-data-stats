import React, { useRef, useLayoutEffect } from 'react';
import styled from 'styled-components';
import * as d3 from 'd3';
import { ReactComponent as Whistle } from '../assets/icons/whistle.svg';
import { DragHandle } from '@styled-icons/material/DragHandle';
import { ArrowBack } from '@styled-icons/material/ArrowBack';
import { ArrowForward } from '@styled-icons/material/ArrowForward';

import IconWrapper from '../components/common/IconWrapper';

import useResizeObserver from '../hooks/useResizeObserver';
import { convertToMinutes } from '../utils/formatText';

const AttacksTimeFilterChart = ({
  chartConfig,
  data,
  handleUpdateRangeFilters,
  teams,
  dataFilterObject,
}) => {
  const matchTimeFilterObject = dataFilterObject.filters.reduce((acc, val) => {
    return val.rangeFilters
      ? val.rangeFilters.find((f) => f.dataAttribute === 'matchTime')
      : acc;
  }, []);
  const chartDivRef = useRef();
  const svgRef = useRef();
  const dimensionsRef = useRef();
  dimensionsRef.current = useResizeObserver(chartDivRef);
  const dimensions = dimensionsRef.current;
  const outerWidth = dimensions ? dimensions.width : 0;
  const outerHeight = chartConfig.outerHeight;
  const { margin } = chartConfig;
  const height = outerHeight - margin.top - margin.bottom;
  const width = outerWidth ? outerWidth - margin.left - margin.right : 0;

  const xScaleRef = useRef();

  const brush = dimensions
    ? d3.brushX().extent([
        [0, 0],
        [width - margin.right, height],
      ])
    : null;

  useLayoutEffect(() => {
    const svg = d3.select(svgRef.current);
    const xDomain = d3.extent(data, (d) => d.matchTime);
    const xScale = d3.scaleLinear().domain(xDomain).range([0, width]).nice();

    const bounds = matchTimeFilterObject?.bounds
      ? matchTimeFilterObject.bounds
      : [];

    const boundsArray = [];

    bounds.forEach((bound, index) => {
      boundsArray.push({
        x: bound,
        showLine: true,
        label: convertToMinutes(bound),
      });
      if (index === 0 && xScale(bounds[1] - bounds[0]) > 130) {
        boundsArray.push({
          x: bounds[0] + (bounds[1] - bounds[0]) / 2,
          showLine: false,
          label: `Total ${convertToMinutes(bounds[1] - bounds[0])}`,
        });
      }
    });

    const maxMatchTime = data.reduce((acc, val) => {
      return val.matchTime;
    }, 0);
    const goals = [];
    data
      .filter((d) => d.goal)
      .forEach((d) => {
        goals.push({
          endTime: d.matchTime,
          homeScore: d.homeScore,
          awayScore: d.awayScore,
          teamId: d.attackTeamId,
        });
      });
    const bins = goals.map((goal, index) => {
      const startTime = goals[index - 1] ? goals[index - 1].endTime : 0;
      return {
        x0: startTime,
        x1: goal.endTime,
        homeScore: goal.homeScore,
        awayScore: goal.awayScore,
        index,
        fill: teams.reduce((acc, val) => {
          return val.teamId === goal.teamId
            ? val.shotColour
              ? val.shotColour
              : val.colour
            : acc;
        }, '#fff'),
        opacity: 0.7,
      };
    });

    const periods = [{ label: '1', matchTime: 0 }];
    data.forEach((a) => {
      if (a.matchComplete) {
        periods.push({
          label: '',
          matchTime: a.matchTime,
        });
      } else {
        if (a.endOfPeriod) {
          periods.push({
            label: a.matchPeriod + 1,
            matchTime: a.matchTime,
          });
        }
      }
    });

    const periodLabelsArray = periods.map((period) => {
      return {
        x1: period.matchTime,
        label: period.label,
      };
    });

    const periodLinesArray = periods.map((period) => {
      return {
        x1: period.matchTime,
        label: period.label,
        fill: '#fff',
        opacity: 1,
      };
    });

    svg
      .selectAll('.bottomLine')
      .data([0])
      .join(
        (enter) =>
          enter
            .append('line')
            .attr('class', '.bottomLine')
            .attr('x1', margin.right)
            .attr('y1', height + margin.top)
            .attr('x2', xScale(maxMatchTime) + margin.right)
            .attr('y2', height + margin.top)

            .attr('stroke', '#ffffff')
            .attr('opacity', 0.7),
        (update) =>
          update
            .transition()
            .attr('y1', height + margin.top)
            .attr('x2', xScale(maxMatchTime) + margin.right)
            .attr('y2', height + margin.top),
        (exit) => exit.remove(),
      )

      .enter();

    const bars = d3
      .select('#binsContainer')
      .attr('width', width)
      .attr('height', height);

    bars
      .selectAll('.bins')
      .data(bins)
      .join(
        (enter) =>
          enter
            .append('rect')
            .attr('class', 'bins')
            // .attr("fill", "#720126")
            .attr('fill', (d) => d.fill)
            .attr('opacity', (d) => d.opacity)
            .attr('stroke', '#000000')
            .attr('stroke-width', 1)
            .attr('stroke-opacity', 1)
            .attr('x', (d) => xScale(d.x0))
            .attr('width', (d) => xScale(d.x1) - xScale(d.x0))
            .attr('y', 0)
            .attr('height', height),
        (update) =>
          update
            .transition()
            .attr('x', (d) => xScale(d.x0))
            .attr('width', 2)
            .attr('y', 0)
            .attr('height', height),
        (exit) => exit.remove(),
      );

    const boundsMarkers = d3
      .select('#boundsMarkersContainer')
      .attr('width', outerWidth)
      .attr('height', outerHeight);

    boundsMarkers
      .selectAll('.boundsMarkers')
      .data(boundsArray)
      .join(
        (enter) =>
          enter
            .append('line')
            .attr('class', 'boundsMarkers')
            .attr('stroke-dasharray', 4)
            .attr('opacity', (d) => (d.showLine ? 1 : 0))
            .attr('y1', height)
            .attr('y2', outerHeight - margin.bottom / 2)
            .attr('stroke', '#ffffff'),
        (update) =>
          update
            .transition()
            .attr('width', 2)
            .attr('x1', (d) => xScale(d.x) + margin.left)
            .attr('x2', (d) => xScale(d.x) + margin.left),
        (exit) => exit.remove(),
      );

    const boundsMarkersLabels = d3
      .select('#boundsMarkersLabelsContainer')
      .attr('width', outerWidth)
      .attr('height', outerHeight);

    boundsMarkersLabels
      .selectAll('.boundsMarkersLabels')
      .data(boundsArray)
      .join(
        (enter) =>
          enter
            .append('text')
            .attr('class', 'boundsMarkersLabels')
            .attr('font-size', 15)
            .attr('y', outerHeight - 2)
            .attr('opacity', 0.8)
            .attr('fill', '#ffffff')
            .attr('text-anchor', 'middle'),
        (update) =>
          update
            .transition()
            .text((d) => d.label)
            .attr('width', 2)
            .attr('x', (d) => xScale(d.x) + margin.left),
        (exit) => exit.remove(),
      );

    const periodLinesSelection = d3
      .select('#periodLinesContainer')
      .attr('width', outerWidth)
      .attr('height', outerHeight);

    periodLinesSelection
      .selectAll('.periodLines')
      .data(periodLinesArray)
      .join(
        (enter) =>
          enter
            .append('line')
            .attr('class', 'periodLines')
            .attr('stroke-dasharray', 4)
            .attr('opacity', 0.5)
            .attr('y1', margin.top / 2)
            .attr('y2', height + margin.top)
            .attr('stroke', '#ffffff'),
        (update) =>
          update
            .transition()
            .attr('width', 2)
            .attr('x1', (d) => xScale(d.x1) + margin.left)
            .attr('x2', (d) => xScale(d.x1) + margin.left),
        (exit) => exit.remove(),
      );

    d3.select('#finalWhistle')
      .attr('width', 14)
      .attr('height', 14)
      .attr('x', xScale(maxMatchTime) + margin.left - 10)
      .attr('y', outerHeight - (margin.bottom * 3) / 4);

    const periodLabels = d3
      .select('#periodLabelsContainer')
      .attr('width', outerWidth)
      .attr('height', outerHeight);

    periodLabels
      .selectAll('.periodLabel')
      .data(periodLabelsArray)
      .join(
        (enter) =>
          enter
            .append('text')
            .attr('class', 'periodLabel')
            .attr('fill', '#fff')
            .attr('y', outerHeight - (margin.bottom * 3) / 4 + 10)
            .attr('text-anchor', 'middle')
            .attr('font-size', 11),
        (update) =>
          update
            .transition()
            .text((d) => d.label)
            .attr('x', (d) => xScale(d.x1) + margin.left),
        (exit) => exit.remove(),
      );

    periodLabels
      .selectAll('.startPeriodLabel')
      .append('text')
      .attr('class', 'startPeriodLabel')
      .attr('fill', '#fff')
      .attr('y', outerHeight - margin.bottom / 2)
      .attr('text-anchor', 'middle')
      .attr('x', margin.left / 2)
      .attr('font-size', 11)
      .text('P:');

    const xAxisLabels = d3
      .select('#xAxisLabelsContainer')
      .attr('width', width)
      .attr('height', height);

    xAxisLabels
      .selectAll('.xAxisLabel')
      .data(bins)
      .join(
        (enter) =>
          enter
            .append('text')
            .attr('class', 'xAxisLabel')
            .attr('fill', '#fff')
            .attr('y', 0)
            .attr('text-anchor', 'middle')
            .attr('x', (d) => xScale(d.x1))
            .attr('font-size', 11),
        (update) =>
          update
            .transition()
            .attr('x', (d) => xScale(d.x1))
            .text((d) =>
              (d.homeScore + d.awayScore) % 4 === 0
                ? `${d.homeScore}-${d.awayScore}`
                : '',
            ),
        (exit) => exit.remove(),
      );

    xScaleRef.current = xScale;
    const onBrushEnd = ({ selection }) => {
      let bounds;
      if (selection) {
        const [x1, x2] = selection;
        bounds = [xScaleRef.current.invert(x1), xScaleRef.current.invert(x2)];
      }
      handleUpdateRangeFilters({ dataAttribute: 'matchTime', bounds });
    };

    if (brush) {
      brush.on('end', onBrushEnd);
      d3.select('#brush')
        .attr('width', width)
        .call(brush)
        .selectAll('.selection')
        .attr('fill', '#fff')
        .attr('stroke', '#000')
        .attr('stroke-width', 2);
    }
  }, [
    brush,
    data,
    handleUpdateRangeFilters,
    height,
    margin.bottom,
    margin.left,
    margin.right,
    margin.top,
    matchTimeFilterObject,
    outerHeight,
    outerWidth,
    teams,
    width,
  ]);

  return (
    <Container>
      <Instructions>
        <RotatedIcon size={20}>
          <DragHandleIcon />
        </RotatedIcon>
        <IconWrapper size={20}>
          <ArrowBack />
        </IconWrapper>
        <InstructionsText>
          click & drag to select part of the match
        </InstructionsText>
        <IconWrapper size={20}>
          <ArrowForward />
        </IconWrapper>
        <RotatedIcon size={20}>
          <DragHandleIcon />
        </RotatedIcon>
      </Instructions>
      <ChartDiv ref={chartDivRef}>
        <svg
          width={outerWidth}
          height={outerHeight}
          id="filterChart"
          ref={svgRef}
        >
          <g id="xAxis" className="xAxis"></g>
          <g id="boundsMarkersContainer"></g>
          <g id="boundsMarkersLabelsContainer"></g>
          <g
            id="binsContainer"
            transform={`translate(${margin.left}, ${margin.top})`}
          />
          <g id="periodLabelsContainer" />
          <g id="periodLinesContainer" />
          <g
            id="xAxisLabelsContainer"
            transform={`translate(${margin.left}, ${margin.top / 2})`}
          />
          <g
            id="brush"
            className="brush"
            transform={`translate(${margin.left}, ${margin.top})`}
          />
          <Whistle id="finalWhistle" />
        </svg>
      </ChartDiv>
    </Container>
  );
};

export default AttacksTimeFilterChart;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  color: ${(props) => props.theme.colours.mainColour};
  fill: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.mainAccentBackground};
  padding: 5px;
`;

const ChartDiv = styled.div`
  width: 100%;
  display: inline-block;
  color: white;
  height: 100%;
`;

const Instructions = styled.div`
  display: flex;
  width: 100%;
  justify-content: center;
`;

const DragHandleIcon = styled(DragHandle)``;

const RotatedIcon = styled(IconWrapper)`
  transform: rotate(90deg);
  margin-left: 0;
  margin-right: 0;
`;

const InstructionsText = styled.div`
  padding-top: 5px;
  font-size: 12px;
  user-select: none;
`;

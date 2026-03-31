import React, { useState, useEffect, useRef } from "react";
import styled from "styled-components";
import * as d3 from "d3";

import { FilterList as FilterIcon } from "@styled-icons/material/FilterList";
import IconWrapper from "../components/common/IconWrapper";
import DropDownSelector from "../components/common/DropDownSelector";

const HistogramFilterChart = ({
  dimensions,
  chartConfig,
  data,
  handleUpdateRangeFilters,
  dataAttributes,
  leagues,
}) => {
  const [dataAttribute, setDataAttribute] = useState(
    dataAttributes[0].dataAttribute
  );
  const activeLeagueIds = leagues
    .filter((l) => l.active)
    .map((l) => l.leagueId);

  const dataFilteredByLeagues = data.filter((d) =>
    activeLeagueIds.includes(d.leagueId)
  );
  const margin = chartConfig.margin;
  const outerHeight = 130;
  const height = outerHeight - margin.top - margin.bottom;
  const outerWidth = dimensions ? dimensions.width : 0;
  const width = outerWidth ? outerWidth - margin.left - margin.right : 0;

  const xScaleRef = useRef();
  const yScaleRef = useRef();

  const brush = dimensions
    ? d3.brushX().extent([
        [0, 0],
        [width, height],
      ])
    : null;

  const handleChangeDataAttribute = (newDataAttribute) => {
    if (newDataAttribute) {
      setDataAttribute(newDataAttribute.dataAttribute);
      d3.select("#brush").call(brush.move, null);
      handleUpdateRangeFilters({ dataAttribute: dataAttribute, bounds: null });
    }
  };

  useEffect(() => {
    const dataAttributeObject = dataAttributes.find(
      (d) => d.dataAttribute === dataAttribute
    );
    const xDomain = d3.extent(dataFilteredByLeagues, (d) => d[dataAttribute]);
    const xScale = d3.scaleLinear().domain(xDomain).range([0, width]).nice();
    const histogram = d3
      .bin()
      .value((d) => d[dataAttribute])
      .domain(xScale.domain())
      .thresholds(xScale.ticks(10));

    let bins = histogram(dataFilteredByLeagues);

    const yMax = d3.max(bins, (d) => d.length);

    const yScale = d3.scaleLinear().domain([0, yMax]).range([height, 0]);

    const bars = d3
      .select("#binsContainer")
      .attr("width", width)
      .attr("height", height)
      .attr("transform", `translate(${margin.left} ${margin.top})`);

    bars
      .selectAll(".bins")
      .data(bins)
      .join(
        (enter) =>
          enter
            .append("rect")
            .attr("class", "bins")
            // .attr("fill", "#720126")
            .attr("fill", "rgba(45,45,45,0.9)")
            .attr("opacity", 0.9)
            .attr("stroke", "transparent")
            .attr("stroke-width", 1)
            .attr("stroke-opacity", 0.3)
            .attr("x", (d) => xScale(d.x0))
            .attr("width", (d) => xScale(d.x1) - xScale(d.x0))
            .attr("y", (d) => yScale(d.length))
            .attr("height", (d) => height - yScale(d.length)),
        (update) =>
          update
            .transition()
            .duration(10)
            .attr("x", (d) => xScale(d.x0))
            .attr("width", (d) => xScale(d.x1) - xScale(d.x0))
            .attr("y", (d) => yScale(d.length))
            .attr("height", (d) => height - yScale(d.length)),
        (exit) => exit.remove()
      );

    const xAxisLabels = d3
      .select("#xAxisLabelsContainer")
      .attr("width", width)
      .attr("height", height);

    xAxisLabels
      .selectAll(".xAxisLabel")
      .data(bins)
      .join(
        (enter) =>
          enter
            .append("text")
            .attr("class", "xAxisLabel")
            .attr("fill", "#fff")
            .attr("y", height + 30)
            .attr("opacity", 0.3)
            .attr("text-anchor", "middle")
            .attr("x", (d) => xScale(d.x0) + (xScale(d.x1) - xScale(d.x0)) / 2)
            .attr("font-size", 16),
        (update) =>
          update
            .transition()
            .duration(10)
            .attr("x", (d) => xScale(d.x0) + (xScale(d.x1) - xScale(d.x0)) / 2)
            .text((d) => dataAttributeObject.valueFormat(d.x0)),
        (exit) => exit.remove()
      );

    xScaleRef.current = xScale;
    yScaleRef.current = yScale;
    const onBrushEnd = ({ selection }) => {
      let bounds;
      if (selection) {
        const [x1, x2] = selection;
        bounds = [xScaleRef.current.invert(x1), xScaleRef.current.invert(x2)];
      }
      handleUpdateRangeFilters({ dataAttribute, bounds });
    };

    if (brush) {
      brush.on("end", onBrushEnd);
      d3.select("#brush")
        .attr("transform", `translate(${margin.left} ${margin.top})`)
        .call(brush)
        .selectAll(".selection")
        .attr("fill", "#000")
        .attr("stroke", "#000")
        .attr("stroke-width", 2);
    }
  }, [
    brush,
    data,
    dataAttribute,
    dataAttributes,
    dataFilteredByLeagues,
    height,
    margin.left,
    margin.top,
    handleUpdateRangeFilters,
    width,
  ]);

  return (
    <Container>
      <SelectRow>
        <FilterIconWrapper size={22}>
          <FilterIcon />
        </FilterIconWrapper>
        <DropDownSelector
          items={[...dataAttributes]}
          itemKey="dataAttribute"
          valueKey="brushLabel"
          placeholder=""
          width={300}
          onChange={handleChangeDataAttribute}
          initialItem={dataAttributes[0]}
          closeOnClickOutside={true}
          idRef="filterOption"
        />
      </SelectRow>
      <ChartDiv height={outerHeight} width={outerWidth}>
        <svg width={outerWidth} height={outerHeight} id="histogramChart">
          <g
            id="xAxis"
            className="xAxis"
            transform={`translate(0, ${height - margin.bottom})`}
          />
          <g id="binsContainer" />
          <g id="xAxisLabelsContainer" />
          <g id="brush" className="brush" />
        </svg>
      </ChartDiv>
    </Container>
  );
};

export default HistogramFilterChart;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  color: ${(props) => props.theme.colours.mainColour};
  fill: ${(props) => props.theme.colours.mainColour};
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  padding-top: 10px;
`;

const SelectRow = styled.div`
  display: flex;
  width: 100%;
  justify-content: center;
`;

const ChartDiv = styled.div`
  width: 100%;
  display: inline-block;
  color: white;
  height: 100%;
`;

const FilterIconWrapper = styled(IconWrapper)`
  opacity: 0.5;
`;

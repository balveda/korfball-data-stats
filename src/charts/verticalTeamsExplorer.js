import * as d3 from "d3";

import { labelFormats } from "../utils/formatText";

function verticalTeamsExplorer(chartObject, onTeamHovered, setSelectedTeam) {
  const margin = { left: 0, top: 0, right: 10, bottom: 10 };
  let data = [];
  let filtered = [];
  let dataAttribute;
  let dataFilter;
  let showTeamRanking = false;
  let sortTeamRanking;
  let setDimensions;
  let showMeanLineLabel = true;
  let svg;
  let selectedTeam;

  let height;
  let width;
  const duration = 1000;

  let updateChart;

  function chart(selection) {
    if (!selection) return;
    d3.selection.prototype.moveToBack = function () {
      return this.each(function () {
        var firstChild = this.parentNode.firstChild;
        if (firstChild) {
          this.parentNode.insertBefore(this, firstChild);
        }
      });
    };
    selection.each(function () {
      const xScale = d3
        .scaleLinear()
        .range([margin.left, width - margin.right])
        .domain([0, d3.max(data.map((d) => d[dataAttribute]))]);

      const yScale = d3
        .scaleBand()
        .range([margin.top, height - margin.bottom])
        .domain(data.map((d) => d.teamId))
        .paddingInner(0.1);

      const textScale = d3.scaleLinear().range([10, 18]).domain([32, 4]);

      const dom = d3.select(this);
      svg = svg
        ? svg
        : dom
            .append("svg")
            .attr("class", "explorerChart")
            .attr("height", height)
            .attr("width", width);
      const filter = svg.append("defs").append("filter").attr("id", "glow");

      // eslint-disable-next-line
      const feGaussianBlur = filter
        .append("feGaussianBlur")
        .attr("stdDeviation", "2.5")
        .attr("result", "coloredBlur");
      const feMerge = filter.append("feMerge");
      // eslint-disable-next-line
      const feMergeNode_1 = feMerge
        .append("feMergeNode")
        .attr("in", "coloredBlur");
      // eslint-disable-next-line
      const feMergeNode_2 = feMerge
        .append("feMergeNode")
        .attr("in", "SourceGraphic");

      updateChart = function () {
        const { valueFormat } = chartObject.dataAttributes.find(
          (d) => d.dataAttribute === dataAttribute
        );
        if (dataFilter) {
          filtered = data.filter(
            (d) => d[dataFilter.filter] === dataFilter.value
          );
        } else {
          filtered = data;
        }

        filtered.sort((a, b) => b[dataAttribute] - a[dataAttribute]);

        xScale
          .domain([0, d3.max(filtered.map((d) => d[dataAttribute]))])
          .range([margin.left, width - margin.right]);
        yScale.domain(filtered.map((d) => d.teamId));

        const meanValue = d3.mean(filtered, (d) => d[dataAttribute]);

        const lineData = [{ type: "mean", meanValue }];

        const meanLine = svg
          .selectAll(".meanLine")
          .data(lineData, (d) => d.type);

        if (showMeanLineLabel) {
          const meanLineEnter = meanLine
            .enter()
            .append("line")
            .attr("class", "meanLine")
            .attr("x1", (d) => xScale(d.meanValue))
            .attr("y1", yScale(0))
            .attr("x2", (d) => xScale(d.meanValue))
            .attr("y2", height - margin.bottom)
            .attr("stroke", "#D4C6CC")
            .attr("stroke-width", 2)
            .attr("stroke-dasharray", "5,5")
            .attr("d", "M5 20 l215 0")
            .attr("opacity", 1);

          meanLineEnter
            .merge(meanLine)
            .transition()
            .duration(duration)
            .attr("x1", (d) => xScale(d.meanValue))
            .attr("y1", yScale(0))
            .attr("x2", (d) => xScale(d.meanValue))
            .attr("y2", height - margin.bottom);
          d3.selectAll(".meanLine").moveToBack();
        } else {
          meanLine.remove();
        }

        const meanLineLabel = svg
          .selectAll(".meanLineLabel")
          .data(lineData, (d) => d.type);

        if (showMeanLineLabel) {
          const meanLineLabelEnter = meanLineLabel
            .enter()
            .append("text")
            .attr("font-size", textScale(filtered.length / 2))
            .attr("class", "meanLineLabel")
            .attr("x", (d) => xScale(d.meanValue) + 4)
            .attr("y", height - 20)
            .attr("text-anchor", "start")
            .text((d) => `${labelFormats[valueFormat](d.meanValue)}`)
            .attr("opacity", 0)
            .attr("fill", "white")
            .attr("width", 100);

          meanLineLabelEnter
            .merge(meanLineLabel)
            .text((d) => `${labelFormats[valueFormat](d.meanValue)}`)
            .transition()
            .duration(duration)
            .attr("opacity", 1)
            .attr("x", (d) => xScale(d.meanValue) + 4);
        } else {
          meanLineLabel.remove();
        }

        const selectedTeamIndicator = svg.selectAll(".selectedTeamIndicator");

        if (selectedTeam) {
          const selectedTeamIndicatorEnter = selectedTeamIndicator
            .data(filtered.filter((t) => t.wkTeamId === selectedTeam.wkTeamId))
            .enter()
            .append("rect")
            .attr("class", "selectedTeamIndicator")
            .attr("fill", (d) => d.colour)
            .attr("height", yScale.bandwidth())
            .attr("width", 15)
            .attr("x", width - 10)
            .attr("y", (d) => yScale(d.teamId));

          selectedTeamIndicatorEnter
            .merge(selectedTeamIndicator)
            .transition()
            .duration(duration)
            .attr("height", yScale.bandwidth())
            .attr("fill", (d) => d.colour)
            .attr("y", (d) => yScale(d.teamId))
            .attr("fill-opacity", 0.9);
        } else {
          selectedTeamIndicator.remove();
        }

        const bars = svg
          .selectAll(".displayBar")
          .data(filtered, (d) => d.wkTeamId);

        const barsEnter = bars
          .enter()
          .append("rect")
          .attr("class", "displayBar")
          .attr("fill", (d) => d.colour)
          .attr("cursor", "pointer")
          .attr("height", yScale.bandwidth())
          .attr("y", (d) => yScale(d.teamId))
          .attr("rx", 6)
          .attr("ry", 6)
          .attr("width", () => xScale(filtered[0][dataAttribute]))
          .on("mouseover", (event, d) => {
            const x = event.pageX;
            const y = event.pageY;
            return onTeamHovered(d, x, y);
          })
          .on("click", (event, d) => {
            return setSelectedTeam(d);
          })
          .attr("stroke", (d) => d.fill)
          .attr("fill-opacity", 0)
          .attr("filter", "url(#glow)");

        barsEnter
          .merge(bars)
          .transition()
          .duration(duration)
          .attr("height", yScale.bandwidth())
          .attr("y", (d) => yScale(d.teamId))
          .attr("width", (d) => xScale(d[dataAttribute]))
          .attr("fill-opacity", 0.9);

        bars
          .exit()
          .transition()
          .duration(650)
          .delay(function (d, i) {
            return (data.length - i) * 5;
          })
          .style("fill-opacity", 0)
          .attr("height", 0)
          .attr("x", 0)
          .attr("width", 0)
          .remove();

        const labels = svg
          .selectAll(".barLabel")
          .data(filtered, (d) => d.teamId);
        labels.exit().remove();

        labels
          .enter()
          .append("text")
          .attr("class", "barLabel")
          .attr("y", (d) => yScale(d.teamId) + yScale.bandwidth() / 2)
          .attr("x", 50)
          .attr("fill", "white")
          .attr("font-size", textScale(filtered.length))
          .attr("dominant-baseline", "middle")
          .on("click", (event, d) => {
            return setSelectedTeam(d);
          })
          .attr("cursor", "pointer")
          .merge(labels)
          .transition()
          .duration(duration)

          .text((d) => {
            return xScale(d[dataAttribute]) > 200 ? d.teamName : "";
          })
          .attr("y", (d) => yScale(d.teamId) + yScale.bandwidth() / 2)
          .attr("font-size", textScale(filtered.length));

        const values = svg
          .selectAll(".barValues")
          .data(filtered, (d) => d.teamId);
        values.exit().remove();

        values
          .enter()
          .append("text")
          .attr("class", "barValues")
          .attr(
            "x",
            (d) => xScale(d[dataAttribute]) - textScale(filtered.length) * 2.5
          )
          .attr("y", (d) => yScale(d.teamId) + yScale.bandwidth() / 2)
          .text((d) => labelFormats[valueFormat](d[dataAttribute]))
          .attr("fill", "white")
          .attr("font-size", textScale(filtered.length))
          .attr("dominant-baseline", "middle")
          .attr("opacity", 0)
          .merge(values)
          .text((d) => labelFormats[valueFormat](d[dataAttribute]))
          .transition()
          .duration(duration)
          .attr("y", (d) => yScale(d.teamId) + yScale.bandwidth() / 2)
          .attr(
            "x",
            (d) => xScale(d[dataAttribute]) - textScale(filtered.length) * 2.5
          )
          .attr("opacity", 1)
          .attr("font-size", textScale(filtered.length));

        const ranking = svg
          .selectAll(".rankingValues")
          .data(filtered, (d) => d.teamId);
        ranking.exit().remove();

        if (showTeamRanking) {
          ranking
            .enter()
            .append("text")
            .attr("class", "rankingValues")
            .attr("x", width - 20)
            .attr("y", (d) => yScale(d.teamId) + yScale.bandwidth() / 2)
            .text((d) => {
              if (d.ranking < 10) {
                return d.ranking.toString(10).padStart(2, "\xa0");
              } else {
                return d.ranking;
              }
            })
            .attr("fill", "#fff")
            .attr("font-size", textScale(filtered.length))
            .attr("alignment-baseline", "middle")
            .attr("opacity", 0)
            .merge(ranking)

            .transition()
            .duration(duration)
            .attr("y", (d) => yScale(d.teamId) + yScale.bandwidth() / 2)
            .attr("opacity", 1)
            .attr("font-size", textScale(filtered.length));
        } else {
          ranking.remove();
        }

        chart.updateChart = updateChart;
      };
    });

    updateChart();
  }

  chart.data = function (value) {
    if (!arguments.length) return data;
    data = value;
    if (typeof updateChart === "function") {
      updateChart();
    }
    return chart;
  };

  chart.dataAttribute = function (value) {
    if (!arguments.length) return dataAttribute;
    dataAttribute = value;
    if (typeof updateChart === "function") {
      updateChart();
    }
    return chart;
  };

  chart.selectedTeam = function (value) {
    if (!arguments.length) return selectedTeam;
    selectedTeam = value;
    if (typeof updateChart === "function") {
      updateChart();
    }
    return chart;
  };

  chart.dataFilter = function (value) {
    if (!arguments.length) return dataFilter;
    dataFilter = value;
    if (typeof updateChart === "function") {
      updateChart();
    }
    return chart;
  };

  chart.showTeamRanking = function (value) {
    if (!arguments.length) return showTeamRanking;
    showTeamRanking = value;
    return chart;
  };

  chart.setDimensions = function (value) {
    if (!arguments.length) return setDimensions;
    height = value.height - margin.top - margin.bottom;
    width = value.width - margin.left - margin.right;
    if (typeof updateChart === "function") {
      updateChart();
    }
    return chart;
  };

  chart.sortTeamRanking = function (value) {
    if (!arguments.length) return sortTeamRanking;
    sortTeamRanking = value;
    if (typeof updateChart === "function") {
      updateChart();
    }
    return chart;
  };

  return chart;
}

export default verticalTeamsExplorer;

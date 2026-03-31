import * as d3 from "d3";

function scatterPlayersExplorer(chartObject, onPlayerHovered) {
  const margin = chartObject
    ? chartObject.margin
    : { left: 0, top: 40, right: 10, bottom: 10 };
  let data = [];
  let dataFilter;
  let setDimensions;
  let dataAttributeX;
  let dataAttributeY;
  let selectedPlayer;
  let svg;
  let hoveredGender;

  let height;
  let width;
  let circleRadius = 10;

  let scaleFromZero = true;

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
      const dom = d3.select(this);
      svg = svg
        ? svg
        : dom
            .append("svg")
            .attr("width", width + margin.left + margin.right)
            .attr("height", height + margin.top + margin.bottom)
            .attr("class", "graph")
            .append("g")
            .attr(
              "transform",
              "translate(" + margin.left + "," + margin.top + ")"
            );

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

      const xScale = d3.scaleLinear().range([0, width]);

      const yScale = d3.scaleLinear().range([height, 0]);

      const xAxis = d3.axisBottom(xScale);
      const yAxis = d3.axisLeft(yScale);

      const xAxisSection = svg
        .append("g")
        .attr("id", "x-axis")
        .attr("class", "x-axis")
        .attr("transform", "translate(0," + height + ")")
        .append("text")
        .attr("class", "label")
        .attr("x", width / 2)
        .attr("fill", "#fff")
        .attr("y", (margin.bottom * 4) / 5)
        .attr("text-anchor", "middle")
        .attr("font-size", 30);

      const yAxisSection = svg
        .append("g")
        .attr("id", "y-axis")
        .attr("class", "y-axis")
        .append("text")
        .attr("class", "label")
        .attr("transform", "rotate(-90)")
        .attr("fill", "#fff")
        .attr("y", -48)
        .attr("x", -height / 2)
        .attr("text-anchor", "middle")
        .attr("font-size", 30);

      updateChart = function () {
        xScale.domain([
          scaleFromZero
            ? 0
            : d3.min(data, (d) => d[dataAttributeX.dataAttribute]),
          d3.max(data, (d) => d[dataAttributeX.dataAttribute]),
        ]);
        yScale.domain([
          scaleFromZero
            ? 0
            : d3.min(data, (d) => d[dataAttributeY.dataAttribute]),
          d3.max(data, (d) => d[dataAttributeY.dataAttribute]),
        ]);
        xAxis.tickFormat(dataAttributeX.valueFormat).tickSize(-height).ticks(5);
        yAxis.tickFormat(dataAttributeY.valueFormat).tickSize(-width).ticks(5);
        d3.select("#x-axis")
          .attr("opacity", 0.7)
          .transition()
          .duration(650)
          .call(xAxis);
        d3.select("#y-axis")
          .attr("opacity", 0.7)
          .transition()
          .duration(650)
          .call(yAxis);
        xAxisSection.text(dataAttributeX.label);
        yAxisSection.text(dataAttributeY.label);

        svg
          .selectAll(".x-axis .tick text")
          .attr("transform", "translate(0,15)");
        svg
          .selectAll(".y-axis .tick text")
          .attr("transform", "translate(-12,0)");

        svg.selectAll(".tick line").attr("opacity", 0.2);
        svg.selectAll(".domain").attr("opacity", 0.2);

        const meanX = dataAttributeX.average(data, "all");
        const meanY = dataAttributeY.average(data, "all");
        const meanXMale = dataAttributeX.average(
          data.filter((d) => d.playerGender === "male"),
          "male"
        );
        const meanYMale = dataAttributeY.average(
          data.filter((d) => d.playerGender === "male"),
          "male"
        );
        const meanXFemale = dataAttributeX.average(
          data.filter((d) => d.playerGender === "female"),
          "female"
        );
        const meanYFemale = dataAttributeY.average(
          data.filter((d) => d.playerGender === "female"),
          "female"
        );

        const averageLinesArray = [];
        if (!hoveredGender) {
          averageLinesArray.push(
            ...[
              {
                dataAttribute: dataAttributeX.dataAttribute,
                x1: meanX,
                x2: meanX,
                label: `Av. ${
                  dataAttributeX.label
                }: ${dataAttributeX.valueFormat(meanX)}`,
              },
              {
                dataAttribute: dataAttributeY.dataAttribute,
                y1: meanY,
                y2: meanY,
                label: `Av. ${
                  dataAttributeY.label
                }: ${dataAttributeY.valueFormat(meanY)}`,
              },
            ]
          );
        }
        if (hoveredGender && hoveredGender === "male") {
          averageLinesArray.push(
            ...[
              {
                dataAttribute: dataAttributeX.dataAttribute,
                x1: meanXMale,
                x2: meanXMale,
                label: `Av. male ${
                  dataAttributeX.label
                }: ${dataAttributeX.valueFormat(meanXMale)}`,
              },
              {
                dataAttribute: dataAttributeY.dataAttribute,
                y1: meanYMale,
                y2: meanYMale,
                label: `Av. male ${
                  dataAttributeY.label
                }: ${dataAttributeY.valueFormat(meanYMale)}`,
              },
            ]
          );
        }

        if (hoveredGender && hoveredGender === "female") {
          averageLinesArray.push(
            ...[
              {
                dataAttribute: dataAttributeX.dataAttribute,
                x1: meanXFemale,
                x2: meanXFemale,
                label: `Av. female ${
                  dataAttributeX.label
                }: ${dataAttributeX.valueFormat(meanXFemale)}`,
              },
              {
                dataAttribute: dataAttributeY.dataAttribute,
                y1: meanYFemale,
                y2: meanYFemale,
                label: `Av. female ${
                  dataAttributeY.label
                }: ${dataAttributeY.valueFormat(meanYFemale)}`,
              },
            ]
          );
        }

        svg
          .selectAll(".averageLines")
          .data(averageLinesArray)
          .join(
            (enter) =>
              enter
                .append("line")
                .attr("class", "averageLines")
                .attr("stroke-dasharray", 4)
                .attr("opacity", 0.9)
                .attr("stroke", "#ffffff"),
            (update) =>
              update
                .transition()
                .attr("width", 2)
                .attr("x1", (d) => (d.x1 ? xScale(d.x1) + margin.left : 0))
                .attr("x2", (d) => (d.x2 ? xScale(d.x2) + margin.left : width))
                .attr("y1", (d) => (d.y1 ? yScale(d.y1) : 0))
                .attr("y2", (d) => (d.y2 ? yScale(d.y2) : height)),
            (exit) => exit.remove()
          );

        svg
          .selectAll(".playerCircle")
          .data(data, (d) => d.uniquePlayerId)
          .join(
            (enter) =>
              enter
                .append("circle")
                .attr("class", "playerCircle")
                .attr("fill", (d) => d.colour)
                .attr("filter", "url(#glow)")
                .attr("opacity", 1)
                .attr("stroke", "black")
                .attr("stroke-width", 1)
                .attr("stroke-opacity", 0.5)
                .attr("cx", (d) => xScale(d[dataAttributeX.dataAttribute]))
                .attr("cy", (d) => yScale(d[dataAttributeY.dataAttribute]))
                .attr("r", circleRadius)
                .on("mouseover", (event, d) => {
                  onPlayerHovered(event, d);
                })
                .on("mouseout", (event) => {
                  onPlayerHovered(event, null);
                }),
            (update) =>
              update
                .transition()
                .duration(650)
                .attr(
                  "opacity",
                  !hoveredGender
                    ? 0.8
                    : (d) => (d.playerGender === hoveredGender ? 1 : 0.3)
                )
                .attr("cx", (d) => xScale(d[dataAttributeX.dataAttribute]))
                .attr("cy", (d) => yScale(d[dataAttributeY.dataAttribute])),
            (exit) =>
              exit.transition().duration(650).attr("opacity", 0).remove()
          );

        svg
          .selectAll(".averageLabels")
          .data(averageLinesArray)
          .join(
            (enter) =>
              enter
                .append("text")
                .attr("class", "averageLabels")
                .attr("opacity", 0.7)
                .attr("fill", "#ffffff")
                .attr("width", 2),
            (update) =>
              update
                .transition()
                .attr("text-anchor", (d) => (d.x1 ? "start" : "end"))
                .attr("font-size", 15)
                .attr("x", (d) =>
                  d.x1 ? xScale(d.x1) + margin.left + 5 : width - 5
                )
                .attr("y", (d) =>
                  d.y1 ? yScale(d.y1) - 6 : (margin.top * 3) / 4
                )
                .text((d) => `${d.label}`),
            (exit) => exit.remove()
          );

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

  chart.scaleFromZero = function (value) {
    if (!arguments.length) return scaleFromZero;
    scaleFromZero = value;
    if (typeof updateChart === "function") {
      updateChart();
    }
    return chart;
  };

  chart.hoveredGender = function (value) {
    if (!arguments.length) return hoveredGender;
    hoveredGender = value;
    if (typeof updateChart === "function") {
      updateChart();
    }
    return chart;
  };

  chart.selectedPlayer = function (value) {
    if (!arguments.length) return selectedPlayer;
    selectedPlayer = value;
    if (typeof updateChart === "function") {
      updateChart();
    }
    return chart;
  };

  chart.setDataAttributeX = function (value) {
    if (!arguments.length) return dataAttributeX;
    dataAttributeX = value;
    if (typeof updateChart === "function") {
      updateChart();
    }
    return chart;
  };

  chart.setDataAttributeY = function (value) {
    if (!arguments.length) return dataAttributeY;
    dataAttributeY = value;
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

  chart.setDimensions = function (value) {
    if (!arguments.length) return setDimensions;
    height = value.height - margin.top - margin.bottom;
    width = value.width - margin.left - margin.right;
    if (typeof updateChart === "function") {
      updateChart();
    }
    return chart;
  };

  return chart;
}

export default scatterPlayersExplorer;

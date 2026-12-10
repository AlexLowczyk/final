import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
 import { COLUMNS, COLUMN_MAP, CATEGORICAL_MAP } from "../constants.js";
 async function getData(distance, colorMap){
      const response = await d3.csv("../../data/games_clean.csv")
      const data = response.map(d => ({
        "Name": d["name"],
        [distance]: +d[distance],
        [colorMap]: d[colorMap],
        "Genre": d["primary_genre"],
        "USD Price": +d["price_usd"],
        "Metacritic": +d["metacritic"],
        "Average Playtime": +d["avg_playtime_hrs"],
        "Positive Ratio": +d["positive_ratio"],
        "Recommendations": +d["recommendations"],
        "Median Playtime": +d["median_playtime_hrs"],
      }));
      return data;
    }
const ValueSelect = document.getElementById("Value");
const ColorMapSelect = document.getElementById("ColorMap");
COLUMNS.forEach(c => { //add all options to the column selectors
    if (COLUMN_MAP[c][1] === false) return;
    ValueSelect.innerHTML += `<option value="${c}" class="${c}">${COLUMN_MAP[c][0]}</option>`;
    }
);
COLUMNS.forEach(c => { //add all options to the color map selectors
    if (CATEGORICAL_MAP[c][1] === false) return;
    ColorMapSelect.innerHTML += `<option value="${c}" class="${c}">${CATEGORICAL_MAP[c][0]}</option>`;
    }
);

var ValueSelectLast = "median_playtime_hrs";
var ColorMapSelectLast = "primary_genre";
ValueSelect.value = ValueSelectLast;
ColorMapSelect.value = ColorMapSelectLast;
ValueSelect.addEventListener("change", async function() {
    d3.select("svg.sonarchart").remove();
    ValueSelectLast = this.value;
    buildVisualization(await getData(this.value, ColorMapSelectLast), this.value, ColorMapSelectLast);
});
ColorMapSelect.addEventListener("change", async function() {
    d3.select("svg.sonarchart").remove();
    ColorMapSelectLast = this.value;
    buildVisualization(await getData(ValueSelectLast, this.value), ValueSelectLast, this.value);
});
//initial values of column selectors
    function buildVisualization(data, distance, colorMap){
      const container = document.getElementById("passsonarcontainer");
         const svgsonar = d3.create("svg").attr("width", 1100).attr("height", 1000).attr("class", "sonarchart");
        console.log("data", data);
        data = data.filter(d => !isNaN(d[distance]))
        .slice(0, 100)
        svgsonar.append("circle")
            .attr("cx", 500)
            .attr("cy", 500)
            .attr("r", 50)
            .attr("fill", "white")
            .attr("stroke", "black");
         let tooltip = d3.select("body").append("div")
          .attr("class", "tooltip")
          .style("position", "absolute")
          .style("visibility", "hidden")
          .style("background-color", "white")
          .style("border", "1px solid black")
          .style("padding", "5px")
          .style("border-radius", "5px");
    const angleStep = (2 * Math.PI) / data.length;
    const outerRadius = d3.scaleLinear()
      .domain([0,d3.max(data, d => d[distance])])
      .range([150, 400]);
    const colorScale = d3.scaleOrdinal()
      .domain(data.map(d => d[colorMap]))
      .range(["#9B87FF", "#FDE3FF", "#8E0066", "#FC00A6","#F98900","#84FF50", "#005D46","#00BCAD","#4500E9"])
        svgsonar.append("defs")
          .append("clipPath")
          .attr("id", "clip")
          .append("rect")
          .attr("x", 60)
          .attr("y", 50)
          .attr("width", 740)
          .attr("height", 600);
    svgsonar.selectAll("path")
      .data(data)
      .enter()
      .append("path")
      .attr("d", d3.arc()
        .innerRadius(50)
        .outerRadius(d => outerRadius(d[distance]))
        .startAngle((d, i) => i * angleStep)
        .endAngle((d, i) => (i + 1) * angleStep)
      )
      .attr("transform", "translate(500, 500)")
      .attr("opacity", 0.8)
      .attr("fill", d => colorScale(d[colorMap]))
      .on("mouseover", function(event, d) {
        tooltip.style("visibility", "visible")
          .html(`
            ${colorMap !== "primary_genre" ? `<strong>Genre:</strong> ${d["Genre"]}<br>` : ""}
            <strong>Name:</strong> ${d["Name"]}<br>
            <strong>Median Playtime:</strong> ${d["Median Playtime"]}<br>
            <strong>Recommendations:</strong> ${d["Recommendations"]}<br>
            <strong>USD Price:</strong> ${d["USD Price"]}<br>
            <strong>Metacritic:</strong> ${d["Metacritic"]}<br>
            <strong>Average Playtime:</strong> ${d["Average Playtime"]}<br>
            <strong>Positive Ratio:</strong> ${d["Positive Ratio"]}<br>
            ${distance !== "median_playtime_hrs" && distance !== "avg_playtime_hrs" && distance !== "price_usd" && distance !== "metacritic" && distance !== "positive_ratio" && distance !== "recommendations" ? `<strong>${distance}:</strong> ${d[distance]}<br>` : ""}
          `)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      }).on("mouseout", function() {
        tooltip.style("visibility", "hidden");
        
      });
      console.log(colorMap)
      console.log(distance);
      svgsonar.append("rect").attr("x", 800).attr("y", 275).attr("width", 150).attr("stroke", "black").attr("fill", "white").attr("id", "legend");
      {colorMap=="primary_genre"? svgsonar.selectAll("rect").attr("height", 200) : svgsonar.selectAll("rect").attr("height", 50)}
        d3.range(colorScale.domain().length).forEach((index) => {
        svgsonar.append("circle")
          .attr("r", 8)
          .attr("stroke", "black")
          .attr("fill", colorScale(colorScale.domain()[index]))
          .attr("transform", `translate(825, ${290 + index * 25})`)
          .attr("id", "1egend");
        svgsonar.append("text")
          .text(colorScale.domain()[index])
          .attr("x", 840)
          .attr("y", 290 + index * 25)
          .attr("dominant-baseline", "middle")
          .attr("font-size", "16px")
          .attr("font-family", "Helvetica");
      });
    container.append(svgsonar.node());
    }
    getData(ValueSelectLast, ColorMapSelectLast).then(data => buildVisualization(data, ValueSelectLast, ColorMapSelectLast));
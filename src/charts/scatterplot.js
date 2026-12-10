 import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
 import { COLUMNS, COLUMN_MAP } from "../constants.js";
 import getColorScale, {colorScatter} from "../colorScale.js";
 async function getData(xAxis, yAxis, sizeMap, colorMap){
      const response = await d3.csv("../../data/games_clean.csv")
      const data = response.map(d => ({
        "Name": d["name"],
        [xAxis]: +d[xAxis],
        [yAxis]: +d[yAxis],
        ...colorMap !="----" ?{[colorMap]: +d[colorMap]}:{},
        "Genre": d["primary_genre"],
        "USD Price": +d["price_usd"],
        "Metacritic": +d["metacritic"],
        "Average Playtime": +d["avg_playtime_hrs"],
        "Positive Ratio": +d["positive_ratio"],
        "Recommendations": +d["recommendations"],
        "Median Playtime": +d["median_playtime_hrs"],
        ...sizeMap !="----" ?{[sizeMap]: +d[sizeMap]}:{},
      }));
      return data;
    }
const XAxisSelect = document.getElementById("XAxis");
const YAxisSelect = document.getElementById("YAxis");
const SizeMapSelect = document.getElementById("SizeMap");
const ColorMapSelect = document.getElementById("ColorMapScatter");
COLUMNS.forEach(c => { //add all options to the column selectors
    if (COLUMN_MAP[c][1] === false) return;
    XAxisSelect.innerHTML += `<option value="${c}" class="${c}">${COLUMN_MAP[c][0]}</option>`;
    YAxisSelect.innerHTML += `<option value="${c}" class="${c}">${COLUMN_MAP[c][0]}</option>`;
    SizeMapSelect.innerHTML += `<option value="${c}" class="${c}">${COLUMN_MAP[c][0]}</option>`;
    ColorMapSelect.innerHTML += `<option value="${c}" class="${c}">${COLUMN_MAP[c][0]}</option>`;
});

//initial values of column selectors
var XAxisLast = "median_playtime_hrs";
XAxisSelect.value = XAxisLast;
YAxisSelect.getElementsByClassName(XAxisLast)[0].hidden = true;
var YAxisLast = "recommendations";
YAxisSelect.value = YAxisLast;
XAxisSelect.getElementsByClassName(YAxisLast)[0].hidden = true;
SizeMapSelect.innerHTML += `<option value="----" class="----">None</option>`;
var SizeMapLast = "----";
SizeMapSelect.value = SizeMapLast;
SizeMapSelect.getElementsByClassName(XAxisLast)[0].hidden = true;
SizeMapSelect.getElementsByClassName(YAxisLast)[0].hidden = true;
ColorMapSelect.innerHTML += `<option value="----" class="----">None</option>`;
var ColorMapLast = "----";
ColorMapSelect.value = ColorMapLast;
ColorMapSelect.getElementsByClassName(XAxisLast)[0].hidden = true;
ColorMapSelect.getElementsByClassName(YAxisLast)[0].hidden = true;
//add event listeners to choose which column the chart is drawn on
XAxisSelect.addEventListener("change", async function() {
    Array.from(document.getElementsByClassName("chart")).map(c => c.remove())
    YAxisSelect.getElementsByClassName(this.value)[0].hidden = true;
    YAxisSelect.getElementsByClassName(XAxisLast)[0].hidden = false;
    SizeMapSelect.getElementsByClassName(XAxisLast)[0].hidden = false;
    SizeMapSelect.getElementsByClassName(this.value)[0].hidden = true;
    ColorMapSelect.getElementsByClassName(XAxisLast)[0].hidden = false;
    ColorMapSelect.getElementsByClassName(this.value)[0].hidden = true;

    XAxisLast = this.value;
    console.log("ColorMapSelect value", ColorMapSelect.value);
    buildVisualization(await getData(this.value, YAxisSelect.value, SizeMapSelect.value,ColorMapSelect.value), this.value, YAxisSelect.value, SizeMapSelect.value, ColorMapSelect.value);
});
YAxisSelect.addEventListener("change", async function() {
    Array.from(document.getElementsByClassName("chart")).map(c => c.remove())
    XAxisSelect.getElementsByClassName(this.value)[0].hidden = true;
    XAxisSelect.getElementsByClassName(YAxisLast)[0].hidden = false;
    SizeMapSelect.getElementsByClassName(this.value)[0].hidden = true;
    SizeMapSelect.getElementsByClassName(YAxisLast)[0].hidden = false;
    YAxisLast = this.value;
    console.log("ColorMapSelect value", ColorMapSelect.value);
    buildVisualization(await getData(XAxisSelect.value, this.value, SizeMapSelect.value, ColorMapSelect.value), XAxisSelect.value, this.value, SizeMapSelect.value, ColorMapSelect.value);
});
SizeMapSelect.addEventListener("change", async function() {
    Array.from(document.getElementsByClassName("chart")).map(c => c.remove())
    if(this.value !== "----") {
        XAxisSelect.getElementsByClassName(this.value)[0].hidden = true;
        YAxisSelect.getElementsByClassName(this.value)[0].hidden = true;
        ColorMapSelect.getElementsByClassName(this.value)[0].hidden = true;
    }
    if(SizeMapLast !== "----") {
        XAxisSelect.getElementsByClassName(SizeMapLast)[0].hidden = false;
        YAxisSelect.getElementsByClassName(SizeMapLast)[0].hidden = false;
        ColorMapSelect.getElementsByClassName(SizeMapLast)[0].hidden = false;
    }
    SizeMapLast = this.value;
    console.log("ColorMapSelect value", ColorMapSelect.value);
    buildVisualization(await getData(XAxisSelect.value, YAxisSelect.value, this.value, ColorMapSelect.value), XAxisSelect.value, YAxisSelect.value, this.value, ColorMapSelect.value);
});
ColorMapSelect.addEventListener("change", async function() {
    Array.from(document.getElementsByClassName("chart")).map(c => c.remove())
    if(this.value !== "----") {
        XAxisSelect.getElementsByClassName(this.value)[0].hidden = true;
        YAxisSelect.getElementsByClassName(this.value)[0].hidden = true;
        SizeMapSelect.getElementsByClassName(this.value)[0].hidden = true;
    }
    if(ColorMapLast !== "----") {
        XAxisSelect.getElementsByClassName(ColorMapLast)[0].hidden = false;
        YAxisSelect.getElementsByClassName(ColorMapLast)[0].hidden = false;
        SizeMapSelect.getElementsByClassName(ColorMapLast)[0].hidden = false;
    }
    ColorMapLast = this.value;
    console.log("ColorMapSelect value", this.value);
    buildVisualization(await getData(XAxisSelect.value, YAxisSelect.value, SizeMapSelect.value, this.value), XAxisSelect.value, YAxisSelect.value, SizeMapSelect.value, this.value);
});


    function buildVisualization(data, xValue, yValue, sizeMapValue, colorMapValue){
    console.log("d3 version", d3.version); // test that d3 loaded
    if(xValue == "metacritic"){
      data = data.filter(d => d[xValue] !== 0);
    }
    if(yValue == "metacritic"){
      data = data.filter(d => d[yValue] !== 0);
    }
        data = data.filter(d => !isNaN(d[xValue]) && !isNaN(d[yValue]))
      .slice(0, 100)
   const xs = data.map(d => d[xValue]);
    const ys = data.map(d => d[yValue]);
    const xMean = d3.mean(xs);
    const yMean = d3.mean(ys);
    const numerator = d3.sum(xs.map((x, i) => (x - xMean) * (ys[i] - yMean)));
    const denX = d3.sum(xs.map(x => Math.pow(x - xMean, 2)));
    const denY = d3.sum(ys.map(y => Math.pow(y - yMean, 2)));
    const slope = numerator / denX;
    const intercept = yMean - slope * xMean;
    const denominator = Math.sqrt(d3.sum(xs.map(x => Math.pow(x - xMean, 2))) * d3.sum(ys.map(y => Math.pow(y - yMean, 2))));
    const correlation = numerator / denominator;
    const colorSlider1Value = +document.getElementById("scatterColorSlider1")?.value;
    console.log("colorSlider1Value", colorSlider1Value);
    const colorSlider2Value = +document.getElementById("scatterColorSlider2")?.value;
    console.log("colorSlider2Value", colorSlider2Value);
    var myColor = colorMapValue != "----" ? colorScatter(colorSlider2Value, colorSlider1Value, d3.min(data, d => d[colorMapValue]), d3.max(data, d => d[colorMapValue]), colorMapValue) : null;
    const container = document.getElementById("scattermapcontainer");
    const svg = d3.create("svg").attr("width", 850).attr("height", 700).attr("class", "chart");
    console.log("data", data);
    const g = svg.append("g");
    const xScale = d3.scaleLinear().domain(d3.extent(data, d => d[xValue])).range([60,840]);
    const xAxis = g.append("g").attr("transform", "translate(0,650)").call(d3.axisBottom(xScale).tickSize(-575));
    const yScale = d3.scaleLinear().domain(d3.extent(data, d => d[yValue])).range([650,100]);
    const yAxis = g.append("g").attr("transform", "translate(60,0)").call(d3.axisLeft(yScale).tickSize(-790));
    const xMin = xScale.invert(60);
    const xMax = xScale.invert(840);
    const y1 = slope * xMin + intercept;
    const y2 = slope * xMax + intercept;
    svg.append("text").text(COLUMN_MAP[xValue][0]).attr("x", 325).attr("y", 675).attr("text-anchor", "middle").attr("dominant-baseline", "middle").attr("font-size", "20px").attr("font-family", "Helvetica")
    svg.append("text").text(COLUMN_MAP[yValue][0]).attr("x", 10).attr("y", 300).attr("text-anchor", "middle").attr("dominant-baseline", "middle").attr("font-size", "20px").attr("font-family", "Helvetica").attr("transform", "rotate(-90, 10, 300)")
    svg.append("text").text(COLUMN_MAP[xValue][0] + " vs " + COLUMN_MAP[yValue][0]).attr("x", 470).attr("y", 30).attr("text-anchor", "middle").attr("dominant-baseline", "middle").attr("font-size", "38px").attr("font-family", "Helvetica")
    g.append("line")
      .attr("x1", xScale(xMin))
      .attr("class", "trend-line")
      .attr("y1", yScale(y1))
      .attr("x2", xScale(xMax))
      .attr("y2", yScale(y2))
      .attr("stroke", "black")
      .attr("stroke-width", 2)
      .attr("clip-path", "url(#clip)")
      .on("mouseover", function(event, d) {
        tooltip.style("visibility", "visible")
          .html(`
            <strong>Correlation:</strong> ${correlation.toFixed(2)}
          `)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      }).on("mouseout", function() {
        tooltip.style("visibility", "hidden");
      });
    const sizeMap = sizeMapValue !== "----" ? d3.scaleLinear()
      .domain(d3.extent(data, d => d[sizeMapValue]))
      .range([5, 12]):null;
    let tooltip = d3.select("body").append("div")
      .attr("class", "tooltip")
      .style("position", "absolute")
      .style("visibility", "hidden")
      .style("background-color", "white")
      .style("border", "1px solid black")
      .style("padding", "5px")
      .style("border-radius", "5px");
    svg.append("defs")
      .append("clipPath")
      .attr("id", "clip")
      .append("rect")
      .attr("x", 60)
      .attr("y", 50)
      .attr("width", 790)
      .attr("height", 600);
    g.selectAll("circle")
      .data(data)
      .enter()
      .append("circle")
      .attr("cx", d =>  xScale(d[xValue]))
      .attr("cy", d =>  yScale(d[yValue]))
      .attr("r", sizeMapValue != "----"?d => sizeMap(d[sizeMapValue]):10)
      .attr("opacity", 0.8)
      .attr("clip-path", "url(#clip)")
      .style("fill", colorMapValue != "----" ? d=>myColor(d[colorMapValue]) : "black")
      .on("mouseover", function(event, d) {
        tooltip.style("visibility", "visible")
          .html(`
            <strong>Genre:</strong> ${d["Genre"]}<br>
            <strong>Name:</strong> ${d["Name"]}<br>
            <strong>Median Playtime:</strong> ${d["Median Playtime"]}<br>
            <strong>Recommendations:</strong> ${d["Recommendations"]}<br>
            <strong>USD Price:</strong> ${d["USD Price"]}<br>
            <strong>Metacritic:</strong> ${d["Metacritic"]}<br>
            <strong>Average Playtime:</strong> ${d["Average Playtime"]}<br>
            <strong>Positive Ratio:</strong> ${d["Positive Ratio"]}
          `)
          .style("left", (event.pageX + 10) + "px")
          .style("top", (event.pageY - 10) + "px");
      }).on("mouseout", function() {
        tooltip.style("visibility", "hidden");
      });
      const zoom = d3.zoom()
        .scaleExtent([.25, 10])
        .on("zoom", (event) => {
          let newX = event.transform.rescaleX(xScale);
          let newY = event.transform.rescaleY(yScale);
          xAxis.call(d3.axisBottom(newX).tickSize(-575));
          yAxis.call(d3.axisLeft(newY).tickSize(-790));
          g.selectAll("circle").attr("cx", d => newX(d[xValue])).attr("cy", d => newY(d[yValue]));
              const xMin = newX.invert(60);
              const xMax = newX.invert(850);
            const y1 = slope * xMin + intercept;
    const y2 = slope * xMax + intercept;
          g.selectAll(".trend-line")
            .attr("x1", d => newX(xMin))
            .attr("x2", d => newX(xMax))
            .attr("y1", d => newY(y1))
            .attr("y2", d => newY(y2));

        });
      svg.call(zoom);
      console.log(colorMapValue);
      console.log(sizeMapValue)
      if(colorMapValue != "----") {
         d3.select("#scatterColorSlider1").style("visibility", "visible");
        d3.select("#scatterColorSlider2").style("visibility", "visible");
        d3.select("#scatterslider1Value").style("visibility", "visible");
        d3.select("#scatterslider2Value").style("visibility", "visible");
        d3.select("#scatterColorSlide1Label").style("visibility", "visible");
        d3.select("#scatterColorSlide2Label").style("visibility", "visible");
       const colorSlider1 = d3.select("#scatterColorSlider1");
        const colorSlider2 = d3.select("#scatterColorSlider2");
        d3.select("#scatterColorSlider1").on("input", function() {
            const val = +this.value; 
            
            // change text
            d3.select("#scatterslider1Value").text(val);

            // new color scale
            myColor = colorScatter(+colorSlider2.node().value, val, d3.min(data, d => d[colorMapValue]), d3.max(data, d => d[colorMapValue]), colorMapValue);

            //update chart
            svg.selectAll("circle").style("fill", d => myColor(Math.abs(d[colorMapValue])));
        });
        d3.select("#scatterColorSlider2").on("input", function() {
            const val = +this.value; 
            
            // change text
            d3.select("#scatterslider2Value").text(val);

            // new color scale
            myColor = colorScatter(val, +colorSlider1.node().value, d3.min(data, d => d[colorMapValue]), d3.max(data, d => d[colorMapValue]), colorMapValue);

            //update chart
            svg.selectAll("circle").style("fill", d => myColor(Math.abs(d[colorMapValue])));
            
        });
      }
      else{
        d3.select("#scatterColorSlider1").style("visibility", "hidden");
        d3.select("#scatterColorSlider2").style("visibility", "hidden");
        d3.select("#scatterslider1Value").style("visibility", "hidden");
        d3.select("#scatterslider2Value").style("visibility", "hidden");
        d3.select("#scatterColorSlide1Label").style("visibility", "hidden");
        d3.select("#scatterColorSlide2Label").style("visibility", "hidden");
      }
    container.append(svg.node());
    }
    getData(XAxisSelect.value, YAxisSelect.value, SizeMapSelect.value,ColorMapSelect.value).then(data => buildVisualization(data, XAxisSelect.value, YAxisSelect.value, SizeMapSelect.value, ColorMapSelect.value));

import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import { COLUMN_MAP } from "../constants.js";
import getColorScale from "../colorScale.js";

//going to try defining margins before width this time unlike usual
const margin = {top: 10, right: 30, bottom: 50, left: 110};
const width = 900 - margin.left - margin.right;
const height = 500 - margin.top - margin.bottom;

export default function drawHeatMap(isGenre) {
    d3.json(isGenre ? "../data/correlations.json" : "../data/tagcorrelations.json").then((data) => {
        Array.from(document.getElementsByClassName("heat")).map(c => c.remove())
        const svg = d3.create("svg")
                .attr("width", width + margin.left + margin.right)
                .attr("height", height + margin.top + margin.bottom)
                .attr("class", "heat");
        var genres = Object.values(data["Unnamed: 0"]);
        var attrs = Object.keys(data).slice(1);
        console.log(genres);
        console.log(data);

        //X-axis
        var x = d3.scaleBand()
            .range([margin.left, width + margin.left])
            .domain(attrs.map(a => COLUMN_MAP[a][0]))
            .padding(0.01);
        svg.append("g")
            .attr("transform", "translate(0," + (height + margin.top) + ")")
            .call(d3.axisBottom(x))
            .selectAll("text")
                .attr("transform", "rotate(-20)")
                .style("text-anchor", "end");

        //Y-axis
        var y = d3.scaleBand()
            .range([height + margin.top, margin.top])
            .domain(genres)
            .padding(0.01);
        svg.append("g")
            .attr("transform", "translate(" + margin.left + ", 0)")
            .call(d3.axisLeft(y));

        //color scale
        const colorSlider1 = d3.select("#colorSlider1");
        const colorSlider2 = d3.select("#colorSlider2");
        var myColor = getColorScale(+colorSlider2.node().value, +colorSlider1.node().value, 0, 0.45);

        // tooltip creation! modified from: https://d3-graph-gallery.com/graph/heatmap_tooltip.html
        var tooltip = d3.select("body")
            .append("div")
            .style("opacity", 0)
            .attr("class", "tooltip")
            .style("position", "absolute")
            .style("background-color", "white")
            .style("border", "solid")
            .style("border-width", "2px")
            .style("border-radius", "5px")
            .style("padding", "5px")
            .style("pointer-events", "none");

        // functions for tooltip appearing & disappearing
        var mouseover = function(event, d) {
            tooltip.style("opacity", 1)
        }
        var mousemove = function(event, d) {
            var [x, y] = d3.pointer(event, document.body);

            tooltip
                .html(d.genre + " - " + COLUMN_MAP[d.attr][0] + "<br>Correlation: " + Math.round(d.correlation * 100)/100 + "<br>Average Value: " + Math.round(d.mean * 100)/100)
                .style("left", (x + 20) + "px")
                .style("top", (y + 20) + "px")
        }
        var mouseleave = function(event, d) {
            tooltip.style("opacity", 0)
        }

        var rects = svg.selectAll()
            .data(genres.flatMap((genre, i) => //first map each genre (row) along with index of genre
                attrs.map(attr => ({ //next map each attribute (column)
                    genre: genre, //genre is the genre for each
                    attr: attr, //attribute is the attribute for each
                    correlation: data[attr][i][0], //correlation = the data AT the attribute AT the genre AT pos 0
                    mean: data[attr][i][1] //mean = same but at pos 0
                }))
            ))
            .enter()
            .append("rect")
            .attr("x", d => x(COLUMN_MAP[d.attr][0]))
            .attr("y", d => y(d.genre))
            .attr("width", x.bandwidth())
            .attr("height", y.bandwidth())
            .attr("stroke", "black")
            .attr("stroke-width", 0.5)
            .style("fill", d => myColor(Math.abs(d.correlation)))
            .on("mouseover", mouseover)
            .on("mousemove", mousemove)
            .on("mouseleave", mouseleave);

        d3.select("#colorSlider1").on("input", function() {
            const val = +this.value; 
            
            // change text
            d3.select("#slider1Value").text(val);

            // new color scale
            myColor = getColorScale(+colorSlider2.node().value, val, 0, 0.45);

            //update chart
            rects.style("fill", d => myColor(Math.abs(d.correlation)));
        });
        d3.select("#colorSlider2").on("input", function() {
            const val = +this.value; 
            
            // change text
            d3.select("#slider2Value").text(val);

            // new color scale
            myColor = getColorScale(val, +colorSlider1.node().value, 0, 0.45);

            //update chart
            rects.style("fill", d => myColor(Math.abs(d.correlation)));
        });

        heatmapcontainer.append(svg.node());
    })
}

drawHeatMap(true);

document.getElementById("heatSelect").addEventListener("change", e => {
    drawHeatMap(e.target.value === "genre");
});
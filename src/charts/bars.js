import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import { COLUMNS, COLUMN_MAP } from "../constants.js";

//defining constants here
const width = 900;
const height = 700;
const margin = {top: 10, right: 100, bottom: 100, left: 100};

export default function drawBars(col1, col2) {
    d3.csv("../../data/top10games.csv").then((data) => {
        const svg = d3.create("svg")
                .attr("width", width)
                .attr("height", height)
                .attr("class", "bar");
        
        //filters to only two or one column(s) other than name
        var top10 = data.map(d => ({name: d.name, [col1]: d[col1], [col2]: d[col2]}));
        console.log(top10);

        drawTop10(svg, top10, col1, col2);
    })
}

function drawTop10(svg, top10, col1, col2) {
    //X-axis
    var x = d3.scaleBand()
        .domain(top10.map(d => d.name))
        .range([margin.left, width - margin.right]);
    svg.append("g")
        .attr("transform", `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x).tickSize(0))
        .selectAll("text")
        .attr("transform", "rotate(-20)")
        .style("text-anchor", "end");

    //Y-axis
    var y1 = d3.scaleLinear()
        .domain([0, d3.max(top10, d => +d[col1])])
        .range([height - margin.bottom, margin.top]);
    svg.append("g")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y1));

    //creates second Y-axis if specified
    if (col2 !== "----") {
        var y2 = d3.scaleLinear()
            .domain([0, d3.max(top10, d => +d[col2])])
            .range([height - margin.bottom, margin.top]);
        svg.append("g")
            .attr("transform", `translate(${width - margin.right}, 0)`)
            .call(d3.axisRight(y2));
    }

    svg.selectAll("bar")
        .data(top10)
        .enter()
        .append("rect")
            .attr("x", function(d) { return x(d.name) + x.bandwidth() * 0.25/2.5; })
            .attr("y", function(d) { return y1(+d[col1]); })
            .attr("width", col2 === "----" ? x.bandwidth() * 2/2.5 : x.bandwidth()/2.5)
            .attr("height", function(d) { return height - margin.bottom - y1(+d[col1]); })
            .attr("fill", "#9B87FF")
    if (col2 !== "----") {
        svg.selectAll("bar2")
            .data(top10)
            .enter()
            .append("rect")
                .attr("x", function(d) { return x(d.name) + x.bandwidth() * 1.25/2.5; })
                .attr("y", function(d) { return y2(+d[col2]); })
                .attr("width", x.bandwidth()/2.5)
                .attr("height", function(d) { return height - margin.bottom - y2(+d[col2]); })
                .attr("fill", "#8E0066");
    }

    //Y axis titles
    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -height/2.3)
        .attr("y", 15)
        .attr("text-anchor", "middle")
        .text(COLUMN_MAP[col1][0]);
    if (col2 !== "----") {
        svg.append("text")
            .attr("transform", "rotate(90)")
            .attr("x", height/2.3)
            .attr("y", -width + 15)
            .attr("text-anchor", "middle")
            .text(COLUMN_MAP[col2][0]);
    }
        
    //puts the SVG in the webpage!
    barscriptcontainer.append(svg.node());
}

const col1Select = document.getElementById("col1");
const col2Select = document.getElementById("col2");
col2Select.innerHTML += `<option value="----" class="----">----</option>`;
COLUMNS.forEach(c => { //add all options to the column selectors
    if (COLUMN_MAP[c][1] === false) return;
    col1Select.innerHTML += `<option value="${c}" class="${c}">${COLUMN_MAP[c][0]}</option>`;
    col2Select.innerHTML += `<option value="${c}" class="${c}">${COLUMN_MAP[c][0]}</option>`;
});

//initial values of column selectors
var col1Last = "total_reviews";
col1Select.value = col1Last;
col2Select.getElementsByClassName(col1Last)[0].hidden = true;
var col2Last = "negative_reviews";
col2Select.value = col2Last;
col1Select.getElementsByClassName(col2Last)[0].hidden = true;

//add event listeners to choose which column the chart is drawn on
col1Select.addEventListener("change", function() {
    Array.from(document.getElementsByClassName("bar")).map(c => c.remove())
    col2Select.getElementsByClassName(this.value)[0].hidden = true;
    col2Select.getElementsByClassName(col1Last)[0].hidden = false;
    col1Last = this.value;
    drawBars(this.value, col2Select.value);
});
col2Select.addEventListener("change", function() {
    Array.from(document.getElementsByClassName("bar")).map(c => c.remove())
    if (this.value !== "----") {
        col1Select.getElementsByClassName(this.value)[0].hidden = true;
    }
    if (col2Last !== "----") {
        col1Select.getElementsByClassName(col2Last)[0].hidden = false;
    }
    col2Last = this.value;
    drawBars(col1Select.value, this.value);
});

//draw the initial chart
drawBars(col1Last, col2Last);

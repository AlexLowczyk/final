import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

//defining constants here
const width = 800;
const height = 600;
const margin = {top: 10, right: 20, bottom: 20, left: 20};

export default function drawBars() {
    d3.csv("../data/games.csv").then((data) => {
        const svg = d3.create("svg")
                .attr("width", width)
                .attr("height", height);
        
        
    })
}

drawBars();
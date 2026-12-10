import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

export function drawScatter(container, games) {
    // add scatter code here
    d3.select(container)
    .append("p")
    .attr("class", "placeholder")
    .text(`Scatterplot goes here (${games.length} games loaded)`);
}

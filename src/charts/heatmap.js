import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

export function drawHeatmap(container, games) {
  // Add heatmap code here
  d3.select(container)
    .append("p")
    .attr("class", "placeholder")
    .text(`Heatmap goes here (${games.length} games loaded)`);
}

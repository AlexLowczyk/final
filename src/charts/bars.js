import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

export function drawBars(container, games) {
  // Add barchart code here
  d3.select(container)
    .append("p")
    .attr("class", "placeholder")
    .text(`Bar chart goes here (${games.length} games loaded)`);
}

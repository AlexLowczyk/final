import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

export default function getColorScale(hue, hue2, min, max, colorMapName) {
    function getColor(data) {
        //halfway point has highest chroma, meanwhile luminance decreases linearly
        var halfway = (min+max)/2;
        return d3.hcl((max-data)/(max-min) * (hue2 - hue) + hue, (halfway-min-Math.abs(halfway-data))/(halfway-min)*90 + 10, (max-data)/(max-min)*80 + 20)
    }

    var width = 2000;
    var height = 50;

    document.getElementById("colorLegend")?.remove();   

    const svg = d3.create("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("id", "colorLegend");

    for (let i = 0; i < 10; i++) {
        svg.append("rect")
            .attr("x", i * 100 + 165)
            .attr("y", 0)
            .attr("width", 100)
            .attr("height",100)
            .attr("fill", getColor(i/9 * (max-min) + min));
        
        svg.append("text")
            .attr("x", i * 100 + 55 + 165)
            .attr("y", 30)
            .attr("text-anchor", "middle")
            .attr("fill", i < 4 ? "black" : "white")
            .text(Math.round((i/9 * (max-min) + min) * 100)/100);
    }

    svg.append("text")
            .attr("x", 0)
            .attr("y", 30)
            .attr("text-anchor", "left")
            .text(colorMapName);

    colorcontainer.append(svg.node());

    return getColor;
}
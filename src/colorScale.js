import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

export default function getColorScale(hue, hue2, min, max) {
    function getColor(data) {
        //halfway point has highest chroma, meanwhile luminance decreases linearly
        var halfway = (min+max)/2;
        return d3.hcl((max-data)/(max-min) * (hue2 - hue) + hue, (halfway-min-Math.abs(halfway-data))/(halfway-min)*90 + 10, (max-data)/(max-min)*80 + 20)
    }

    var width = 665;
    var height = 50;

    document.getElementById("colorLegend")?.remove();   

    const svg = d3.create("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("id", "colorLegend");

    for (let i = 0; i < 10; i++) {
        svg.append("rect")
            .attr("x", i * 50 + 165)
            .attr("y", 0)
            .attr("width", 50)
            .attr("height", 50)
            .attr("fill", getColor(i/9 * (max-min) + min));
        
        svg.append("text")
            .attr("x", i * 50 + 25 + 165)
            .attr("y", 30)
            .attr("text-anchor", "middle")
            .attr("fill", i < 4 ? "black" : "white")
            .text(Math.round((i/9 * (max-min) + min) * 100)/100);
    }

    svg.append("text")
            .attr("x", 0)
            .attr("y", 30)
            .attr("text-anchor", "left")
            .text("Correlation Coefficient: ");

    colorcontainer.append(svg.node());

    return getColor;
}
export function colorScatter(hue,hue2, min, max, colorMapName){
    if(colorMapName !== "----") {
        console.log("reaching here for some reason");
    function getScatterColor(data) {
        //halfway point has highest chroma, meanwhile luminance decreases linearly
        var halfway = (min+max)/2;
        console.log("max - data: ", max - data);
        console.log("max - min: ", max - min);
        console.log("halfway: ", halfway);
        console.log("hue2 - hue: ", hue2 - hue);
        console.log("hue: ", hue);
        console.log("hue2: ", hue2);
        console.log("calculated hue: ", (max-data)/(max-min) * (hue2 - hue) + hue);
        return d3.hcl((max-data)/(max-min) * (hue2 - hue) + hue, (halfway-min-Math.abs(halfway-data))/(halfway-min)*90 + 10, (max-data)/(max-min)*80 + 20)
    }
    var width = 2000;
    var height = 50;

    document.getElementById("ScattercolorLegend")?.remove();   

    const scatttersvg = d3.create("svg")
        .attr("width", width)
        .attr("height", height)
        .attr("id", "ScattercolorLegend")
        .attr("transform", "translate(-165, 0)");

    for (let i = 0; i < 10; i++) {
        scatttersvg.append("rect")
            .attr("x", i * 110 + 165)
            .attr("y", 0)
            .attr("width", 110)
            .attr("height",100)
            .attr("fill", getScatterColor(i/9 * (max-min) + min));
            //console.log("color: ", getScatterColor(i/9 * (max-min) + min), "hue: ", hue, "hue2: ", hue2, "min: ", min, "max: ", max, "colorMapName: ", colorMapName);
        
        scatttersvg.append("text")
            .attr("x", i * 110 + 55 + 165)
            .attr("y", 30)
            .attr("text-anchor", "middle")
            .attr("fill", i < 4 ? "black" : "white")
            .text(Math.round((i/9 * (max-min) + min) * 100)/100);
    }

    scatttersvg.append("text")
            .attr("x", 160)
            .attr("y", 30)
            .attr("text-anchor", "end")
            .text(colorMapName);

    colorscattercontainer.append(scatttersvg.node());

    return getScatterColor;
}
else{
    document.getElementById("ScattercolorLegend")?.remove();
    return null;
}
}
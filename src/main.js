import { loadGames } from "./data.js";
import { setUpSearch } from "./search.js";
//import { drawBars } from "./charts/bars.js";
//import { drawHeatmap } from "./charts/heatmap.js";
import { drawScatter } from "./charts/scatter.js";

const charts = {
  //"#bars": drawBars,
  //"#heatmap": drawHeatmap,
  "#scatter": drawScatter,
};

try {
  const games = await loadGames();
  setUpSearch(games);

  for (const [selector, draw] of Object.entries(charts)) {
    try {
      draw(document.querySelector(selector), games);
    } catch (error) {
      console.error(`Could not draw ${selector}`, error);
    }
  }
} catch (error) {
  console.error("Could not load the game data", error);
}

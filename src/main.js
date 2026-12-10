import { loadGames } from "./data.js";
import { setUpSearch } from "./search.js";

try {
  const games = await loadGames();
  setUpSearch(games);
} catch (error) {
  console.error("Could not load the game data", error);
}

import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

const GAMES_URL = new URL("../data/games_clean.csv", import.meta.url);

const NUMBER_COLUMNS = [
  "appid", "release_year", "price_usd", "initial_price_usd",
  "owners_low", "owners_high", "owners_mid",
  "positive_reviews", "negative_reviews", "total_reviews", "positive_ratio",
  "metacritic", "recommendations", "avg_playtime_hrs", "median_playtime_hrs",
  "peak_ccu", "required_age", "num_languages", "review_rank",
];
const BOOLEAN_COLUMNS = ["is_free", "windows", "mac", "linux"];
const LIST_COLUMNS = ["genres", "top_tags", "categories"];

const parseDate = d3.timeParse("%Y-%m-%d");

function parseGame(row) {
  const game = {};
  for (const [column, value] of Object.entries(row)) {
    game[column] = value === "" ? null : value;
  }
  for (const column of NUMBER_COLUMNS) {
    if (game[column] !== null) game[column] = Number(game[column]);
  }
  for (const column of BOOLEAN_COLUMNS) {
    game[column] = game[column] === "TRUE";
  }
  for (const column of LIST_COLUMNS) {
    game[column] = game[column] === null ? [] : game[column].split(", ");
  }
  game.release_date = game.release_date === null ? null : parseDate(game.release_date);
  return game;
}

export function loadGames() {
  return d3.csv(GAMES_URL, parseGame);
}

export function gameUrl(game) {
  return `game.html?appid=${game.appid}`;
}

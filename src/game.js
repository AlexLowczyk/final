import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import { loadGames } from "./data.js";

const NO_DATA = "No data";

const orNoData = (format) => (value) => (value === null ? NO_DATA : format(value));

const text = orNoData(String);
const number = orNoData(d3.format(","));
const percent = orNoData(d3.format(".0%"));
const hours = orNoData((value) => `${d3.format(",.1f")(value)} hours`);
const price = orNoData((value) => (value === 0 ? "Free" : d3.format("$,.2f")(value)));
const date = orNoData(d3.timeFormat("%B %-d, %Y"));
const age = orNoData((value) => (value === 0 ? "None" : `${value}+`));
const list = (values) => (values.length === 0 ? NO_DATA : values.join(", "));

const STATS = [
  ["positive_ratio", "Positive reviews", percent],
  ["total_reviews", "Total reviews", number],
  ["owners_mid", "Estimated owners", number],
  ["median_playtime_hrs", "Median playtime", hours],
  ["peak_ccu", "Daily peak players", number],
  ["metacritic", "Metacritic score", number],
];

const DETAILS = [
  ["Developer", (game) => text(game.developer)],
  ["Publisher", (game) => text(game.publisher)],
  ["Release date", (game) => date(game.release_date)],
  ["Genres", (game) => list(game.genres)],
  ["Top tags", (game) => list(game.top_tags)],
  ["Features", (game) => list(game.categories)],
  ["Platforms", (game) => list(platforms(game))],
  ["Supported languages", (game) => number(game.num_languages)],
  ["Required age", (game) => age(game.required_age)],
  ["Current price", (game) => price(game.price_usd)],
  ["Full price", (game) => price(game.initial_price_usd)],
  ["Free to play", (game) => (game.is_free ? "Yes" : "No")],
  ["Positive reviews", (game) => number(game.positive_reviews)],
  ["Negative reviews", (game) => number(game.negative_reviews)],
  ["Total reviews", (game) => number(game.total_reviews)],
  ["Positive share", (game) => percent(game.positive_ratio)],
  ["Review rank", (game) => number(game.review_rank)],
  ["Recommendations", (game) => number(game.recommendations)],
  ["Metacritic score", (game) => number(game.metacritic)],
  ["Estimated owners (range)", ownersRange],
  ["Estimated owners (midpoint)", (game) => number(game.owners_mid)],
  ["Average playtime", (game) => hours(game.avg_playtime_hrs)],
  ["Median playtime", (game) => hours(game.median_playtime_hrs)],
  ["Daily peak players", (game) => number(game.peak_ccu)],
  ["Steam app ID", (game) => text(game.appid)],
];

function platforms(game) {
  return [["windows", "Windows"], ["mac", "Mac"], ["linux", "Linux"]]
    .filter(([column]) => game[column])
    .map(([, label]) => label);
}

function ownersRange(game) {
  if (game.owners_low === null) return NO_DATA;
  return `${number(game.owners_low)} to ${number(game.owners_high)}`;
}

function comparison(games, column, value) {
  if (value === null) return "";
  const values = games.map((game) => game[column]).filter((other) => other !== null);
  const lower = values.filter((other) => other < value).length;
  return `Higher than ${Math.floor((lower / values.length) * 100)}% of games`;
}

function showGame(game, games) {
  document.title = `${game.name} | Steam game details`;
  d3.select("#name").text(game.name);
  d3.select("#summary").text(
    [list(game.genres), date(game.release_date), price(game.price_usd)]
      .filter((part) => part !== NO_DATA)
      .join(" · ")
  );

  d3.select("#header-image")
    .on("error", (event) => { event.currentTarget.hidden = true; })
    .attr("src", `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/header.jpg`);

  const stat = d3.select("#stats")
    .selectAll("div")
    .data(STATS)
    .join("div")
    .attr("class", "stat");
  stat.append("p").text(([, label]) => label);
  stat.append("p").attr("class", "stat-value").text(([column, , format]) => format(game[column]));
  stat.append("p").attr("class", "stat-note").text(([column]) => comparison(games, column, game[column]));

  const detail = d3.select("#details").selectAll("div").data(DETAILS).join("div");
  detail.append("dt").text(([label]) => label);
  detail.append("dd").text(([, value]) => value(game));

  d3.select("#store-link").attr("href", game.store_url);
  document.querySelector("#status").hidden = true;
  document.querySelector("#game").hidden = false;
}

try {
  const games = await loadGames();
  const appid = Number(new URLSearchParams(location.search).get("appid"));
  const game = games.find((candidate) => candidate.appid === appid);

  if (game) {
    showGame(game, games);
  } else {
    document.querySelector("#status").textContent = "Game is not in our data.";
  }
} catch (error) {
  console.error("Could not show the game", error);
  document.querySelector("#status").textContent = "Game data could not be loaded.";
}

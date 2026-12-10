import { gameUrl } from "./data.js";

const MAX_RESULTS = 10;

function simplify(text) {
  return text.normalize("NFD").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

export function setUpSearch(games) {
  const input = document.querySelector("#search");
  const results = document.querySelector("#search-results");
  const message = document.querySelector("#search-message");
  const entries = games.map((game) => ({ game, name: simplify(game.name) }));

  function findGames(query) {
    const matches = entries.filter(({ name }) => name.includes(query));
    const starts = matches.filter(({ name }) => name.startsWith(query));
    const others = matches.filter(({ name }) => !name.startsWith(query));
    return [...starts, ...others].slice(0, MAX_RESULTS).map(({ game }) => game);
  }

  function showResults() {
    const query = simplify(input.value);
    const found = query === "" ? [] : findGames(query);

    results.replaceChildren(...found.map((game) => {
      const link = document.createElement("a");
      link.href = gameUrl(game);
      link.textContent = game.release_year === null ? game.name : `${game.name} (${game.release_year})`;
      const item = document.createElement("li");
      item.append(link);
      return item;
    }));
    message.textContent = query !== "" && found.length === 0 ? "No games found." : "";
  }

  input.addEventListener("input", showResults);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") results.querySelector("a")?.click();
  });

  showResults();
}

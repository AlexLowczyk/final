import csv
from collections import Counter
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"

# we can change this but this will exclude the very small genres (like we talked about in class)
MIN_GAMES_PER_GENRE = 10


def split_list(text):
    return list(dict.fromkeys(item.strip() for item in text.split(",") if item.strip()))

def is_zero(text):
    return text != "" and float(text) == 0

def blank(row, *columns):
    for column in columns:
        row[column] = ""

with open(DATA / "games.csv", encoding="utf-8", newline="") as file:
    reader = csv.DictReader(file)
    columns = [column for column in reader.fieldnames if column != "primary_genre"]
    games = list(reader)

genre_counts = Counter(genre for game in games for genre in split_list(game["genres"]))
changes = Counter()

for game in games:
    if is_zero(game["total_reviews"]):
        changes["missing reviews"] += 1
        blank(game, "positive_reviews", "negative_reviews", "total_reviews", "positive_ratio")
        if game["owners_range"] == "0 .. 20,000":
            changes["missing owners"] += 1
            blank(game, "owners_range", "owners_low", "owners_high", "owners_mid")
        if is_zero(game["peak_ccu"]):
            changes["missing peak players"] += 1
            blank(game, "peak_ccu")

    if is_zero(game["avg_playtime_hrs"]):
        changes["missing playtime"] += 1
        blank(game, "avg_playtime_hrs", "median_playtime_hrs")

    if game["is_free"] == "FALSE" and is_zero(game["price_usd"]):
        changes["missing price"] += 1
        blank(game, "price_usd", "initial_price_usd")

    genres = split_list(game["genres"])
    game["genres"] = ", ".join(g for g in genres if genre_counts[g] >= MIN_GAMES_PER_GENRE)
    game["top_tags"] = ", ".join(split_list(game["top_tags"]))
    game["categories"] = ", ".join(split_list(game["categories"]))

with open(DATA / "games_clean.csv", "w", encoding="utf-8", newline="") as file:
    writer = csv.DictWriter(file, columns, extrasaction="ignore", lineterminator="\n")
    writer.writeheader()
    writer.writerows(games)

print(f"Wrote {len(games)} games to games_clean.csv")
for name, count in changes.items():
    print(f"  {name}: {count}")
rare = sorted(g for g, n in genre_counts.items() if n < MIN_GAMES_PER_GENRE)
print(f"  genres removed: {', '.join(rare)}")

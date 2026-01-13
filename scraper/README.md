# SeriesGraph CLI for Watchfolio

A Python CLI tool to fetch TV show episode ratings from SeriesGraph.com.

> **Note**: The Watchfolio web app has built-in search - you can search and load shows directly without using this CLI!

## Requirements

- Python 3.7+
- No external dependencies (uses stdlib only)

## Usage

### Search for Shows

```bash
python scrape.py search "breaking bad"
python scrape.py search "game of thrones"
python scrape.py search "the office" --limit 5
```

Output:
```
============================================================
SEARCH RESULTS
============================================================
1. [1396] Breaking Bad (2008) - Rating: 8.9
2. [85271] Breaking Bad: Original Minisodes (2009)
============================================================

To fetch a show, use:
  python scrape.py fetch <ID> --name "Show Name"
```

### Fetch Show Data

```bash
# Basic fetch
python scrape.py fetch 1396

# With show name
python scrape.py fetch 1396 --name "Breaking Bad"

# Save to specific file
python scrape.py fetch 1396 --name "Breaking Bad" --output bb.json
```

## Common TMDB IDs

| Show | TMDB ID |
|------|---------|
| Breaking Bad | 1396 |
| Game of Thrones | 1399 |
| The Office (US) | 2316 |
| Friends | 1668 |
| Stranger Things | 66732 |
| The Mandalorian | 82856 |
| House of the Dragon | 94997 |
| Silo | 125988 |

## Output Format

The tool outputs JSON compatible with Watchfolio:

```json
{
  "showName": "Breaking Bad",
  "showId": "1396",
  "averageRating": 8.89,
  "episodes": [
    {"season": 1, "episode": 1, "title": "Pilot", "rating": 9.0},
    {"season": 1, "episode": 2, "title": "Cat's in the Bag...", "rating": 8.6}
  ]
}
```

## Alternative: Use the Web Interface

The Watchfolio web app (`npm run dev`) has built-in search powered by the SeriesGraph API. Just:

1. Start the app: `npm run dev`
2. Type a show name in the search box
3. Click on a result to load the chart

No Python required!

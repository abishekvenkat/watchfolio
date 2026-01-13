#!/usr/bin/env python3
"""
SeriesGraph API Client for Watchfolio
Fetches TV show episode ratings from SeriesGraph.com API

Usage:
    python scrape.py search "breaking bad"    # Search for shows
    python scrape.py fetch 1396               # Fetch by TMDB ID
    python scrape.py fetch 1396 --name "Breaking Bad"

Examples:
    python scrape.py search "game of thrones"
    python scrape.py fetch 1396               # Breaking Bad
    python scrape.py fetch 1399               # Game of Thrones
    python scrape.py fetch 61859              # Silo
"""

import sys
import json
import argparse
import urllib.request
import urllib.error


def search_shows(query: str, limit: int = 10) -> list:
    """
    Search for TV shows on SeriesGraph.

    API Endpoint: https://seriesgraph.com/api/shows/search?searchTerm={query}
    """
    url = f"https://seriesgraph.com/api/shows/search?searchTerm={urllib.parse.quote(query)}"

    print(f"Searching: {query}")

    try:
        req = urllib.request.Request(url, headers={
            'User-Agent': 'Watchfolio/1.0',
            'Accept': 'application/json'
        })

        with urllib.request.urlopen(req, timeout=30) as response:
            data = json.loads(response.read().decode('utf-8'))
            results = data.get('results', [])[:limit]

            return [{
                'id': show['id'],
                'name': show['name'],
                'year': show.get('first_air_date', '')[:4] if show.get('first_air_date') else '',
                'rating': round(show.get('vote_average', 0), 1),
                'votes': show.get('vote_count', 0)
            } for show in results]

    except urllib.error.HTTPError as e:
        print(f"HTTP Error {e.code}: {e.reason}")
        return []
    except Exception as e:
        print(f"Error: {e}")
        return []


def fetch_season_ratings(tmdb_id: str) -> list:
    """
    Fetch episode ratings from SeriesGraph API.

    API Endpoint: https://seriesgraph.com/api/shows/{tmdb_id}/season-ratings
    """
    url = f"https://seriesgraph.com/api/shows/{tmdb_id}/season-ratings"

    print(f"Fetching: {url}")

    try:
        req = urllib.request.Request(url, headers={
            'User-Agent': 'Watchfolio/1.0',
            'Accept': 'application/json'
        })

        with urllib.request.urlopen(req, timeout=30) as response:
            data = json.loads(response.read().decode('utf-8'))
            return data

    except urllib.error.HTTPError as e:
        print(f"HTTP Error {e.code}: {e.reason}")
        if e.code == 404:
            print(f"Show with ID {tmdb_id} not found. Use 'search' to find the correct ID.")
        sys.exit(1)
    except urllib.error.URLError as e:
        print(f"URL Error: {e.reason}")
        sys.exit(1)
    except json.JSONDecodeError:
        print("Error: Invalid JSON response")
        sys.exit(1)


def transform_to_watchfolio_format(api_data: list, show_name: str, tmdb_id: str) -> dict:
    """Transform SeriesGraph API response to Watchfolio format."""
    episodes = []
    total_rating = 0
    rated_count = 0

    for season_data in api_data:
        for ep in season_data.get('episodes', []):
            if 'vote_average' not in ep or ep['vote_average'] is None:
                continue

            rating = ep['vote_average']
            if rating <= 0:
                continue

            episodes.append({
                "season": ep.get('season_number', 1),
                "episode": ep.get('episode_number', 1),
                "title": ep.get('name', f"Episode {ep.get('episode_number', '?')}"),
                "rating": round(rating, 1)
            })

            total_rating += rating
            rated_count += 1

    episodes.sort(key=lambda x: (x['season'], x['episode']))
    avg_rating = round(total_rating / rated_count, 2) if rated_count > 0 else 0

    return {
        "showName": show_name,
        "showId": str(tmdb_id),
        "averageRating": avg_rating,
        "episodes": episodes
    }


def cmd_search(args):
    """Handle search command."""
    query = ' '.join(args.query)
    results = search_shows(query, args.limit)

    if not results:
        print("No results found.")
        return

    print("\n" + "=" * 60)
    print("SEARCH RESULTS")
    print("=" * 60)

    for i, show in enumerate(results, 1):
        year_str = f" ({show['year']})" if show['year'] else ""
        rating_str = f" - Rating: {show['rating']}" if show['rating'] > 0 else ""
        print(f"{i}. [{show['id']}] {show['name']}{year_str}{rating_str}")

    print("=" * 60)
    print("\nTo fetch a show, use:")
    print(f"  python scrape.py fetch <ID> --name \"Show Name\"")
    print(f"\nExample:")
    if results:
        show = results[0]
        print(f"  python scrape.py fetch {show['id']} --name \"{show['name']}\"")


def cmd_fetch(args):
    """Handle fetch command."""
    tmdb_id = args.tmdb_id.strip()
    show_name = args.name or f"Show {tmdb_id}"

    api_data = fetch_season_ratings(tmdb_id)

    if not api_data:
        print("Error: No data returned from API")
        sys.exit(1)

    result = transform_to_watchfolio_format(api_data, show_name, tmdb_id)

    if not result['episodes']:
        print("Warning: No rated episodes found for this show")

    output = json.dumps(result, indent=2)

    print("\n" + "=" * 60)
    print("WATCHFOLIO DATA")
    print("=" * 60)
    print(f"Show: {result['showName']}")
    print(f"TMDB ID: {result['showId']}")
    print(f"Episodes: {len(result['episodes'])}")
    print(f"Average Rating: {result['averageRating']}")
    print("=" * 60)
    print("\nJSON Output:")
    print(output)

    if args.output:
        with open(args.output, 'w') as f:
            f.write(output)
        print(f"\nSaved to: {args.output}")
    else:
        safe_name = show_name.lower().replace(' ', '-').replace('/', '-')
        safe_name = ''.join(c for c in safe_name if c.isalnum() or c == '-')
        filename = f"{tmdb_id}-{safe_name}.json"

        with open(filename, 'w') as f:
            f.write(output)
        print(f"\nSaved to: {filename}")

    print("\nCopy the JSON and paste into Watchfolio, or use the web search!")


def main():
    import urllib.parse

    parser = argparse.ArgumentParser(
        description='Fetch TV show ratings from SeriesGraph.com',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__
    )

    subparsers = parser.add_subparsers(dest='command', help='Commands')

    # Search command
    search_parser = subparsers.add_parser('search', help='Search for TV shows')
    search_parser.add_argument('query', nargs='+', help='Search query')
    search_parser.add_argument('--limit', '-l', type=int, default=10, help='Max results (default: 10)')

    # Fetch command
    fetch_parser = subparsers.add_parser('fetch', help='Fetch show data by TMDB ID')
    fetch_parser.add_argument('tmdb_id', help='TMDB ID of the TV show')
    fetch_parser.add_argument('--name', '-n', default=None, help='Show name (optional)')
    fetch_parser.add_argument('--output', '-o', default=None, help='Output file path')

    args = parser.parse_args()

    if args.command == 'search':
        cmd_search(args)
    elif args.command == 'fetch':
        cmd_fetch(args)
    else:
        parser.print_help()
        print("\n" + "=" * 60)
        print("QUICK START")
        print("=" * 60)
        print("1. Search for a show:")
        print("   python scrape.py search \"breaking bad\"")
        print("\n2. Fetch show data:")
        print("   python scrape.py fetch 1396 --name \"Breaking Bad\"")
        print("\n3. Or just use the Watchfolio web interface!")
        print("   It has built-in search - no Python needed.")


if __name__ == "__main__":
    main()

import { NextResponse } from 'next/server';

interface SeriesGraphSearchResult {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  poster_path: string | null;
  popularity: number;
}

interface SeriesGraphSearchResponse {
  page: number;
  results: SeriesGraphSearchResult[];
  total_pages: number;
  total_results: number;
}

export interface SearchResult {
  id: number;
  name: string;
  year: string;
  rating: number;
  voteCount: number;
  poster: string | null;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get('q');

  if (!query || query.trim().length < 2) {
    return NextResponse.json(
      { error: 'Search query must be at least 2 characters' },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(
      `https://seriesgraph.com/api/shows/search?searchTerm=${encodeURIComponent(query.trim())}`,
      {
        headers: {
          'User-Agent': 'Watchfolio/1.0',
          'Accept': 'application/json',
        },
        next: { revalidate: 300 }, // Cache for 5 minutes
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: `Search failed: ${response.statusText}` },
        { status: response.status }
      );
    }

    const data: SeriesGraphSearchResponse = await response.json();

    // Transform to simplified format
    const results: SearchResult[] = data.results.slice(0, 10).map((show) => ({
      id: show.id,
      name: show.name,
      year: show.first_air_date ? show.first_air_date.substring(0, 4) : '',
      rating: Math.round(show.vote_average * 10) / 10,
      voteCount: show.vote_count,
      poster: show.poster_path
        ? `https://image.tmdb.org/t/p/w92${show.poster_path}`
        : null,
    }));

    return NextResponse.json({
      results,
      total: data.total_results,
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Search failed. Please try again.' },
      { status: 500 }
    );
  }
}

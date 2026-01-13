import { NextResponse } from 'next/server';

interface SeriesGraphEpisode {
  vote_average?: number;
  episode_number: number;
  name: string;
  season_number: number;
  tconst: string;
}

interface SeriesGraphSeason {
  episodes: SeriesGraphEpisode[];
}

interface WatchfolioEpisode {
  season: number;
  episode: number;
  title: string;
  rating: number;
}

interface WatchfolioData {
  showName: string;
  showId: string;
  averageRating: number;
  episodes: WatchfolioEpisode[];
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const url = new URL(request.url);
  const showName = url.searchParams.get('name') || `Show ${id}`;

  try {
    // Fetch from SeriesGraph API
    const response = await fetch(
      `https://seriesgraph.com/api/shows/${id}/season-ratings`,
      {
        headers: {
          'User-Agent': 'Watchfolio/1.0',
          'Accept': 'application/json',
        },
        next: { revalidate: 3600 }, // Cache for 1 hour
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return NextResponse.json(
          { error: `Show with ID ${id} not found. Please check the TMDB ID.` },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: `Failed to fetch data: ${response.statusText}` },
        { status: response.status }
      );
    }

    const apiData: SeriesGraphSeason[] = await response.json();

    // Transform to Watchfolio format
    const episodes: WatchfolioEpisode[] = [];
    let totalRating = 0;
    let ratedCount = 0;

    for (const season of apiData) {
      for (const ep of season.episodes) {
        // Skip episodes without ratings
        if (ep.vote_average === undefined || ep.vote_average === null || ep.vote_average <= 0) {
          continue;
        }

        episodes.push({
          season: ep.season_number,
          episode: ep.episode_number,
          title: ep.name || `Episode ${ep.episode_number}`,
          rating: Math.round(ep.vote_average * 10) / 10,
        });

        totalRating += ep.vote_average;
        ratedCount++;
      }
    }

    // Sort episodes
    episodes.sort((a, b) => {
      if (a.season !== b.season) return a.season - b.season;
      return a.episode - b.episode;
    });

    const result: WatchfolioData = {
      showName,
      showId: id,
      averageRating: ratedCount > 0 ? Math.round((totalRating / ratedCount) * 100) / 100 : 0,
      episodes,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching show data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch show data. Please try again.' },
      { status: 500 }
    );
  }
}

import { Episode, ShowData, ChartData, OHLCData, LineData, AreaData } from '@/types';

/**
 * Transforms raw episode data into OHLC format for candlestick charts
 *
 * OHLC Mapping (per episode):
 * - Close: Current episode rating
 * - Open: Previous episode rating (first episode: open = close)
 * - High: max(open, close)
 * - Low: min(open, close)
 *
 * Green candle = rating went up
 * Red candle = rating went down
 */
export function transformToChartData(showData: ShowData): ChartData {
  const episodes = sortEpisodes(showData.episodes);

  const ohlc: OHLCData[] = [];
  const line: LineData[] = [];
  const area: AreaData[] = [];

  episodes.forEach((episode, index) => {
    const currentRating = episode.rating;
    const previousRating = index > 0 ? episodes[index - 1].rating : currentRating;

    // OHLC data
    ohlc.push({
      time: index + 1, // 1-indexed for display
      open: previousRating,
      high: Math.max(previousRating, currentRating),
      low: Math.min(previousRating, currentRating),
      close: currentRating,
    });

    // Line data
    line.push({
      time: index + 1,
      value: currentRating,
    });

    // Area data
    area.push({
      time: index + 1,
      value: currentRating,
    });
  });

  return { ohlc, line, area, episodes };
}

/**
 * Sort episodes by season and episode number
 */
export function sortEpisodes(episodes: Episode[]): Episode[] {
  return [...episodes].sort((a, b) => {
    if (a.season !== b.season) {
      return a.season - b.season;
    }
    return a.episode - b.episode;
  });
}

/**
 * Calculate average rating from episodes
 */
export function calculateAverageRating(episodes: Episode[]): number {
  if (episodes.length === 0) return 0;

  const sum = episodes.reduce((acc, ep) => acc + ep.rating, 0);
  return Math.round((sum / episodes.length) * 100) / 100;
}

/**
 * Get rating change percentage from first to last episode
 */
export function getRatingChange(episodes: Episode[]): { value: number; percentage: number; isPositive: boolean } {
  const sorted = sortEpisodes(episodes);
  if (sorted.length < 2) {
    return { value: 0, percentage: 0, isPositive: true };
  }

  const firstRating = sorted[0].rating;
  const lastRating = sorted[sorted.length - 1].rating;
  const change = lastRating - firstRating;
  const percentage = ((change / firstRating) * 100);

  return {
    value: Math.round(change * 100) / 100,
    percentage: Math.round(percentage * 100) / 100,
    isPositive: change >= 0,
  };
}

/**
 * Get high and low ratings
 */
export function getRatingRange(episodes: Episode[]): { high: number; low: number; highEp: Episode | null; lowEp: Episode | null } {
  if (episodes.length === 0) {
    return { high: 0, low: 0, highEp: null, lowEp: null };
  }

  let highEp = episodes[0];
  let lowEp = episodes[0];

  episodes.forEach(ep => {
    if (ep.rating > highEp.rating) highEp = ep;
    if (ep.rating < lowEp.rating) lowEp = ep;
  });

  return {
    high: highEp.rating,
    low: lowEp.rating,
    highEp,
    lowEp,
  };
}

/**
 * Validate show data structure
 */
export function validateShowData(data: unknown): data is ShowData {
  if (!data || typeof data !== 'object') return false;

  const obj = data as Record<string, unknown>;

  if (typeof obj.showName !== 'string') return false;
  if (typeof obj.showId !== 'string') return false;
  if (!Array.isArray(obj.episodes)) return false;

  // Validate at least some episodes have required fields
  const validEpisodes = obj.episodes.every((ep: unknown) => {
    if (!ep || typeof ep !== 'object') return false;
    const episode = ep as Record<string, unknown>;
    return typeof episode.rating === 'number' &&
           typeof episode.season === 'number' &&
           typeof episode.episode === 'number';
  });

  return validEpisodes && obj.episodes.length > 0;
}

/**
 * Parse and validate JSON input
 */
export function parseShowData(jsonString: string): ShowData | { error: string } {
  try {
    const data = JSON.parse(jsonString);

    if (!validateShowData(data)) {
      return {
        error: 'Invalid data format. Expected: { showName, showId, episodes: [{ season, episode, rating }] }'
      };
    }

    return data;
  } catch {
    return { error: 'Invalid JSON. Please check your input.' };
  }
}

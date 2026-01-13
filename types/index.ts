export interface Episode {
  season: number;
  episode: number;
  title?: string;
  rating: number;
}

export interface ShowData {
  showName: string;
  showId: string;
  averageRating: number | null;
  episodes: Episode[];
}

export interface OHLCData {
  time: number; // Episode index as time (for chart x-axis)
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface LineData {
  time: number;
  value: number;
}

export interface AreaData {
  time: number;
  value: number;
}

export type ChartType = 'candlestick' | 'line' | 'ohlc' | 'area';

export interface ChartData {
  ohlc: OHLCData[];
  line: LineData[];
  area: AreaData[];
  episodes: Episode[]; // For tooltip info
}

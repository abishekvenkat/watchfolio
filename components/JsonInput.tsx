'use client';

import { useState, useEffect, useCallback } from 'react';
import { parseShowData } from '@/lib/transformData';
import { ShowData } from '@/types';

interface JsonInputProps {
  onDataLoad: (data: ShowData) => void;
}

interface SearchResult {
  id: number;
  name: string;
  year: string;
  rating: number;
  voteCount: number;
  poster: string | null;
}

const EXAMPLE_DATA = `{
  "showName": "Breaking Bad",
  "showId": "1396",
  "averageRating": 9.5,
  "episodes": [
    {"season": 1, "episode": 1, "title": "Pilot", "rating": 9.0},
    {"season": 1, "episode": 2, "title": "Cat's in the Bag...", "rating": 8.6},
    {"season": 1, "episode": 3, "title": "...And the Bag's in the River", "rating": 8.6},
    {"season": 1, "episode": 4, "title": "Cancer Man", "rating": 8.2},
    {"season": 1, "episode": 5, "title": "Gray Matter", "rating": 8.3},
    {"season": 1, "episode": 6, "title": "Crazy Handful of Nothin'", "rating": 9.2},
    {"season": 1, "episode": 7, "title": "A No-Rough-Stuff-Type Deal", "rating": 8.7}
  ]
}`;

type InputMode = 'search' | 'paste';

// Animated chart line SVG component
function AnimatedChartBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-terminal-black z-10" />

      {/* Animated chart lines */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.08]"
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="chartGradient1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0" />
            <stop offset="50%" stopColor="#f59e0b" stopOpacity="1" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="chartGradient2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22c55e" stopOpacity="0" />
            <stop offset="50%" stopColor="#22c55e" stopOpacity="1" />
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Main chart line 1 */}
        <path
          d="M0,400 Q100,380 200,350 T400,300 T600,320 T800,250 T1000,280 T1200,200"
          fill="none"
          stroke="url(#chartGradient1)"
          strokeWidth="2"
          className="chart-line-animate-1"
        />

        {/* Main chart line 2 */}
        <path
          d="M0,450 Q150,420 300,380 T500,350 T700,320 T900,340 T1100,290 T1200,260"
          fill="none"
          stroke="url(#chartGradient2)"
          strokeWidth="1.5"
          className="chart-line-animate-2"
        />

        {/* Candlestick hints */}
        {[100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100].map((x, i) => (
          <g key={i} className="candle-animate" style={{ animationDelay: `${i * 0.1}s` }}>
            <line
              x1={x}
              y1={300 + Math.sin(i) * 50}
              x2={x}
              y2={340 + Math.sin(i) * 50}
              stroke={i % 2 === 0 ? '#22c55e' : '#ef4444'}
              strokeWidth="4"
              opacity="0.3"
            />
          </g>
        ))}
      </svg>

      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(245, 158, 11, 0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(245, 158, 11, 0.5) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px'
        }}
      />
    </div>
  );
}


export default function JsonInput({ onDataLoad }: JsonInputProps) {
  const [mode, setMode] = useState<InputMode>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedShow, setSelectedShow] = useState<SearchResult | null>(null);
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Debounced search
  const handleSearch = useCallback(async (query: string) => {
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    setError(null);

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Search failed');
      }

      setSearchResults(data.results || []);
    } catch {
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) {
        handleSearch(searchQuery);
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, handleSearch]);

  const handleSelectShow = async (show: SearchResult) => {
    setSelectedShow(show);
    setSearchResults([]);
    setSearchQuery(show.name);
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/shows/${show.id}?name=${encodeURIComponent(show.name)}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to fetch data');
        setSelectedShow(null);
        return;
      }

      if (!data.episodes || data.episodes.length === 0) {
        setError('No rated episodes found for this show');
        setSelectedShow(null);
        return;
      }

      onDataLoad(data);
    } catch {
      setError('Network error. Please try again.');
      setSelectedShow(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaste = () => {
    setError(null);

    if (!jsonText.trim()) {
      setError('No data provided. Paste JSON payload.');
      return;
    }

    const result = parseShowData(jsonText);

    if ('error' in result) {
      setError(result.error);
      return;
    }

    onDataLoad(result);
  };

  const loadExample = () => {
    setJsonText(EXAMPLE_DATA);
    setError(null);
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen relative overflow-hidden bg-terminal-black">
      <AnimatedChartBackground />

      {/* Main content */}
      <div className="relative z-20 min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 opacity-0 animate-fade-in">
            <div className="w-2 h-2 rounded-full bg-terminal-amber" />
            <span className="text-xs tracking-[0.2em] text-terminal-muted uppercase">Watchfolio</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-terminal-muted opacity-0 animate-fade-in animation-delay-200">
            <span className="tracking-wider">Powered by SeriesGraph</span>
          </div>
        </header>

        {/* Hero section */}
        <main className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-xl">
            {/* Title section */}
            <div className="text-center mb-12 space-y-6">
              <div className="space-y-3 opacity-0 animate-fade-in animation-delay-100">
                <h1 className="hero-title">
                  <span className="block text-terminal-text">TV Ratings</span>
                  <span className="block text-terminal-amber">Visualized</span>
                </h1>
              </div>
              <p className="text-terminal-muted text-lg max-w-md mx-auto opacity-0 animate-fade-in animation-delay-200 leading-relaxed">
                Transform episode ratings into beautiful market-style charts. Search any show and see its quality trajectory.
              </p>
            </div>

            {/* Input card */}
            <div className="landing-card opacity-0 animate-fade-in animation-delay-300">
              {/* Mode toggle */}
              <div className="flex mb-6">
                <button
                  onClick={() => { setMode('search'); setError(null); }}
                  className={`flex-1 py-3 text-sm tracking-wide transition-all relative ${
                    mode === 'search'
                      ? 'text-terminal-amber'
                      : 'text-terminal-muted hover:text-terminal-text'
                  }`}
                >
                  Search Shows
                  {mode === 'search' && (
                    <div className="absolute bottom-0 left-0 right-0 h-px bg-terminal-amber" />
                  )}
                </button>
                <button
                  onClick={() => { setMode('paste'); setError(null); }}
                  className={`flex-1 py-3 text-sm tracking-wide transition-all relative ${
                    mode === 'paste'
                      ? 'text-terminal-amber'
                      : 'text-terminal-muted hover:text-terminal-text'
                  }`}
                >
                  Paste JSON
                  {mode === 'paste' && (
                    <div className="absolute bottom-0 left-0 right-0 h-px bg-terminal-amber" />
                  )}
                </button>
              </div>

              {/* Search Mode */}
              {mode === 'search' && (
                <div className="space-y-4">
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setSelectedShow(null);
                        setError(null);
                      }}
                      placeholder="Search for any TV show..."
                      className="landing-input"
                      disabled={isLoading}
                      autoFocus
                    />
                    {isSearching && (
                      <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        <div className="loading-spinner" />
                      </div>
                    )}
                  </div>

                  {/* Search Results */}
                  {searchResults.length > 0 && !selectedShow && (
                    <div className="search-results-container">
                      {searchResults.map((show) => (
                        <button
                          key={show.id}
                          onClick={() => handleSelectShow(show)}
                          className="search-result-item"
                        >
                          {show.poster ? (
                            <img
                              src={show.poster}
                              alt={show.name}
                              className="w-12 h-16 object-cover rounded"
                            />
                          ) : (
                            <div className="w-12 h-16 bg-terminal-dark rounded flex items-center justify-center text-terminal-muted text-xs">
                              N/A
                            </div>
                          )}
                          <div className="flex-1 min-w-0 text-left">
                            <div className="text-sm text-terminal-text font-medium truncate">
                              {show.name}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-terminal-muted mt-1">
                              {show.year && <span>{show.year}</span>}
                              {show.rating > 0 && (
                                <span className="text-terminal-amber font-medium">
                                  {show.rating.toFixed(1)}
                                </span>
                              )}
                              {show.voteCount > 0 && (
                                <span className="text-terminal-muted/50">
                                  {show.voteCount.toLocaleString()} votes
                                </span>
                              )}
                            </div>
                          </div>
                          <svg className="w-5 h-5 text-terminal-muted/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Loading state */}
                  {isLoading && selectedShow && (
                    <div className="flex items-center justify-center gap-3 py-12 text-terminal-muted">
                      <div className="loading-spinner" />
                      <span className="text-sm">Loading {selectedShow.name}...</span>
                    </div>
                  )}

                  {/* No results */}
                  {searchQuery.length >= 2 && !isSearching && searchResults.length === 0 && !selectedShow && !isLoading && (
                    <div className="text-center py-8 text-terminal-muted text-sm">
                      No shows found for &ldquo;{searchQuery}&rdquo;
                    </div>
                  )}

                  {/* Hint */}
                  {!searchQuery && !error && (
                    <p className="text-center text-xs text-terminal-muted/60 pt-2">
                      Try &ldquo;Breaking Bad&rdquo;, &ldquo;Game of Thrones&rdquo;, or &ldquo;The Office&rdquo;
                    </p>
                  )}
                </div>
              )}

              {/* Paste Mode */}
              {mode === 'paste' && (
                <div className="space-y-4">
                  <div className="relative">
                    <textarea
                      value={jsonText}
                      onChange={(e) => {
                        setJsonText(e.target.value);
                        setError(null);
                      }}
                      placeholder={`{
  "showName": "Series Name",
  "episodes": [
    {"season": 1, "episode": 1, "rating": 8.5}
  ]
}`}
                      className="landing-textarea"
                      spellCheck={false}
                    />
                    <div className="absolute bottom-3 right-3 flex items-center gap-3">
                      <span className="text-[10px] text-terminal-muted/50 tabular-nums">
                        {jsonText.length} chars
                      </span>
                      <button
                        onClick={loadExample}
                        className="text-[10px] text-terminal-cyan hover:text-terminal-cyan/80 uppercase tracking-wider transition-colors"
                      >
                        Load sample
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handlePaste}
                    className="landing-button w-full"
                  >
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      Generate Chart
                    </span>
                  </button>
                </div>
              )}

              {/* Error Display */}
              {error && (
                <div className="mt-4 p-3 bg-terminal-red/5 border border-terminal-red/20 rounded-lg">
                  <p className="text-sm text-terminal-red/90">{error}</p>
                </div>
              )}
            </div>

            {/* Footer note */}
            <p className="text-center text-xs text-terminal-muted/40 mt-8 opacity-0 animate-fade-in animation-delay-400">
              Data sourced from SeriesGraph.com using TMDB ratings
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

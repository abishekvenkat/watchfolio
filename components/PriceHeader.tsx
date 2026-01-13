'use client';

import { Episode } from '@/types';
import { calculateAverageRating, getRatingChange, getRatingRange } from '@/lib/transformData';

interface PriceHeaderProps {
  showName: string;
  episodes: Episode[];
  hoveredEpisode: Episode | null;
}

export default function PriceHeader({ showName, episodes, hoveredEpisode }: PriceHeaderProps) {
  const avgRating = calculateAverageRating(episodes);
  const change = getRatingChange(episodes);
  const range = getRatingRange(episodes);

  // Display hovered episode rating or average
  const displayRating = hoveredEpisode ? hoveredEpisode.rating : avgRating;
  const displayLabel = hoveredEpisode
    ? `S${hoveredEpisode.season}E${hoveredEpisode.episode}`
    : 'AVG';

  // Calculate percentage from 10 (max rating)
  const percentOf10 = ((displayRating / 10) * 100).toFixed(0);

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Main ticker row */}
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
        {/* Ticker Symbol */}
        <div className="flex items-baseline gap-3">
          <div className="flex items-center gap-2">
            <div className={`w-1 h-8 rounded-sm ${change.isPositive ? 'bg-terminal-green' : 'bg-terminal-red'}`} />
            <h1 className="text-2xl md:text-3xl font-bold text-terminal-text tracking-tight uppercase">
              {showName}
            </h1>
          </div>
          <span className="text-[10px] text-terminal-amber uppercase tracking-widest font-medium">
            WATCHFOLIO
          </span>
        </div>

        {/* Price Display */}
        <div className="flex items-baseline gap-4">
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl md:text-5xl font-bold tabular-nums price-display ${
              hoveredEpisode
                ? 'text-terminal-text'
                : change.isPositive
                  ? 'price-up'
                  : 'price-down'
            }`}>
              {displayRating.toFixed(1)}
            </span>
            <div className="flex flex-col">
              <span className="text-[10px] text-terminal-muted uppercase tracking-wider">{displayLabel}</span>
              <span className="text-[10px] text-terminal-muted/60">{percentOf10}% OF 10</span>
            </div>
          </div>

          {/* Change indicator */}
          {!hoveredEpisode && (
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded ${
              change.isPositive
                ? 'bg-terminal-green/10 border border-terminal-green/20'
                : 'bg-terminal-red/10 border border-terminal-red/20'
            }`}>
              <svg
                className={`w-3 h-3 ${change.isPositive ? 'text-terminal-green rotate-0' : 'text-terminal-red rotate-180'}`}
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 4l8 8h-6v8h-4v-8H4l8-8z" />
              </svg>
              <div className={`flex items-baseline gap-1.5 ${change.isPositive ? 'text-terminal-green' : 'text-terminal-red'}`}>
                <span className="text-sm font-semibold tabular-nums">
                  {change.isPositive ? '+' : ''}{change.value.toFixed(2)}
                </span>
                <span className="text-xs tabular-nums opacity-80">
                  ({change.isPositive ? '+' : ''}{change.percentage.toFixed(1)}%)
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Episode title on hover */}
        {hoveredEpisode && hoveredEpisode.title && (
          <div className="flex items-center gap-2">
            <span className="text-terminal-amber">|</span>
            <span className="text-sm text-terminal-muted">
              {hoveredEpisode.title}
            </span>
          </div>
        )}
      </div>

      {/* Stats Row */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {/* Range stats */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="data-label">HIGH</span>
            <span className="text-sm font-semibold text-terminal-green tabular-nums">
              {range.high.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="data-label">LOW</span>
            <span className="text-sm font-semibold text-terminal-red tabular-nums">
              {range.low.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="data-label">AVG</span>
            <span className="text-sm font-semibold text-terminal-text tabular-nums">
              {avgRating.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="h-4 w-px bg-terminal-border hidden md:block" />

        {/* Episode count */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="data-label">EPISODES</span>
            <span className="text-sm font-semibold text-terminal-text tabular-nums">
              {episodes.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="data-label">SEASONS</span>
            <span className="text-sm font-semibold text-terminal-text tabular-nums">
              {new Set(episodes.map(e => e.season)).size}
            </span>
          </div>
        </div>

        <div className="h-4 w-px bg-terminal-border hidden md:block" />

        {/* Live indicator */}
        <div className="flex items-center gap-2">
          <div className="status-dot status-dot-live" />
          <span className="text-[10px] text-terminal-muted uppercase tracking-wider">
            DATA LOADED
          </span>
        </div>
      </div>
    </div>
  );
}

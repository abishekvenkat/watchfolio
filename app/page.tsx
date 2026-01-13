'use client';

import { useState, useCallback, useEffect } from 'react';
import { ShowData, ChartType, Episode } from '@/types';
import { transformToChartData } from '@/lib/transformData';
import JsonInput from '@/components/JsonInput';
import StockChart from '@/components/StockChart';
import PriceHeader from '@/components/PriceHeader';
import ChartTypeSelector from '@/components/ChartTypeSelector';
import ExportButton from '@/components/ExportButton';

export default function Home() {
  const [showData, setShowData] = useState<ShowData | null>(null);
  const [chartType, setChartType] = useState<ChartType>('candlestick');
  const [hoveredEpisode, setHoveredEpisode] = useState<Episode | null>(null);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleDataLoad = useCallback((data: ShowData) => {
    setShowData(data);
    setHoveredEpisode(null);
  }, []);

  const handleEpisodeHover = useCallback((episode: Episode | null) => {
    setHoveredEpisode(episode);
  }, []);

  const handleReset = useCallback(() => {
    setShowData(null);
    setHoveredEpisode(null);
    setChartType('candlestick');
  }, []);

  // Show JSON input if no data loaded
  if (!showData) {
    return <JsonInput onDataLoad={handleDataLoad} />;
  }

  const chartData = transformToChartData(showData);

  return (
    <div className="min-h-screen flex flex-col terminal-grid">
      {/* Top Status Bar */}
      <div className="border-b border-terminal-border bg-terminal-dark px-4 py-2">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-terminal-amber font-bold text-sm tracking-tight">WATCHFOLIO</span>
            <span className="text-[10px] text-terminal-muted uppercase tracking-wider">TV RATINGS DASHBOARD</span>
          </div>
          <div className="flex items-center gap-6 text-[11px] text-terminal-muted">
            <div className="flex items-center gap-2">
              <div className="status-dot status-dot-live" />
              <span>MARKET OPEN</span>
            </div>
            <span className="tabular-nums">{currentTime}</span>
            <button
              onClick={handleReset}
              className="text-terminal-cyan hover:text-terminal-cyan/80 uppercase tracking-wider transition-colors"
            >
              [NEW QUERY]
            </button>
          </div>
        </div>
      </div>

      {/* Main Header with ticker info */}
      <header className="border-b border-terminal-border bg-terminal-panel/50 px-4 py-5">
        <div className="container mx-auto">
          <div className="flex flex-col gap-5">
            <PriceHeader
              showName={showData.showName}
              episodes={showData.episodes}
              hoveredEpisode={hoveredEpisode}
            />

            {/* Controls Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-dashed border-terminal-border">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="data-label">CHART</span>
                  <ChartTypeSelector value={chartType} onChange={setChartType} />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <ExportButton showName={showData.showName} />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Chart Panel */}
      <div className="flex-1 p-4">
        <div
          id="chart-export-container"
          className="container mx-auto h-full data-panel rounded overflow-hidden"
        >
          {/* Chart Header */}
          <div className="data-panel-header flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-sm ${
                  chartData.ohlc.length > 1 &&
                  chartData.ohlc[chartData.ohlc.length - 1].close >= chartData.ohlc[0].open
                    ? 'bg-terminal-green'
                    : 'bg-terminal-red'
                }`} />
                <span className="text-sm font-semibold text-terminal-text uppercase">
                  {showData.showName}
                </span>
              </div>
              <span className="text-[10px] text-terminal-muted uppercase tracking-wider">
                EPISODE RATINGS
              </span>
            </div>
            <div className="flex items-center gap-4 text-[10px] text-terminal-muted">
              <span className="uppercase tracking-wider">Data from SeriesGraph.com</span>
              <span className="text-terminal-border">|</span>
              <span className="uppercase tracking-wider">{chartType.toUpperCase()} CHART</span>
            </div>
          </div>

          {/* Chart Area */}
          <div className="h-[calc(100%-44px)] min-h-[450px]">
            <StockChart
              data={chartData}
              chartType={chartType}
              showName={showData.showName}
              onEpisodeHover={handleEpisodeHover}
            />
          </div>
        </div>
      </div>

      {/* Bottom Legend Bar */}
      <div className="border-t border-terminal-border bg-terminal-dark px-4 py-3">
        <div className="container mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px]">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-terminal-green/80 rounded-sm" />
                <span className="text-terminal-muted">Rating Increased</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-terminal-red/80 rounded-sm" />
                <span className="text-terminal-muted">Rating Decreased</span>
              </div>
              <div className="h-3 w-px bg-terminal-border" />
              <span className="text-terminal-muted">
                <span className="text-terminal-text">X:</span> Episode Sequence
              </span>
              <span className="text-terminal-muted">
                <span className="text-terminal-text">Y:</span> Rating (0-10)
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-terminal-muted/60 uppercase tracking-wider">
              <span>Hover for details</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

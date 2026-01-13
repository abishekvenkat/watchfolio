'use client';

import { useEffect, useRef, useCallback } from 'react';
import {
  createChart,
  IChartApi,
  ISeriesApi,
  CandlestickData,
  LineData as LWLineData,
  AreaData as LWAreaData,
  Time,
  CrosshairMode,
  CandlestickSeries,
  LineSeries,
  AreaSeries,
  SeriesType,
} from 'lightweight-charts';
import { ChartData, ChartType, Episode } from '@/types';

interface StockChartProps {
  data: ChartData;
  chartType: ChartType;
  showName: string;
  onEpisodeHover?: (episode: Episode | null, index: number) => void;
}

// Chart colors matching trading terminal aesthetic
const CHART_COLORS = {
  background: '#0a0a0a',
  textColor: '#9ca3af',
  gridColor: '#1f2937',
  upColor: '#22c55e',
  downColor: '#ef4444',
  lineColor: '#3b82f6',
  areaTopColor: 'rgba(59, 130, 246, 0.4)',
  areaBottomColor: 'rgba(59, 130, 246, 0.0)',
  crosshairColor: '#6b7280',
};

export default function StockChart({ data, chartType, showName, onEpisodeHover }: StockChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<SeriesType> | null>(null);
  const dataRef = useRef(data);

  // Keep data ref updated
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const handleCrosshairMove = useCallback((param: { time?: Time }) => {
    if (!param.time || !onEpisodeHover) {
      onEpisodeHover?.(null, -1);
      return;
    }

    const index = (param.time as number) - 1; // Convert back to 0-indexed
    if (index >= 0 && index < dataRef.current.episodes.length) {
      onEpisodeHover(dataRef.current.episodes[index], index);
    }
  }, [onEpisodeHover]);

  // Format time index to episode label
  const formatTimeToEpisode = useCallback((time: Time): string => {
    const index = (time as number) - 1;
    if (index >= 0 && index < dataRef.current.episodes.length) {
      const ep = dataRef.current.episodes[index];
      return `S${ep.season}E${ep.episode}`;
    }
    return `EP${time}`;
  }, []);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Create chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: CHART_COLORS.background },
        textColor: CHART_COLORS.textColor,
      },
      grid: {
        vertLines: { color: CHART_COLORS.gridColor },
        horzLines: { color: CHART_COLORS.gridColor },
      },
      localization: {
        timeFormatter: formatTimeToEpisode,
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: CHART_COLORS.crosshairColor,
          width: 1,
          style: 2,
          labelBackgroundColor: '#374151',
        },
        horzLine: {
          color: CHART_COLORS.crosshairColor,
          width: 1,
          style: 2,
          labelBackgroundColor: '#374151',
        },
      },
      rightPriceScale: {
        borderColor: CHART_COLORS.gridColor,
        scaleMargins: {
          top: 0.1,
          bottom: 0.1,
        },
        mode: 0, // Locked - no interaction
      },
      timeScale: {
        borderColor: CHART_COLORS.gridColor,
        timeVisible: false,
        fixLeftEdge: true,
        fixRightEdge: true,
        lockVisibleTimeRangeOnResize: true,
        tickMarkFormatter: (time: Time) => {
          const index = (time as number) - 1;
          if (index >= 0 && index < dataRef.current.episodes.length) {
            const ep = dataRef.current.episodes[index];
            return `S${ep.season}E${ep.episode}`;
          }
          return '';
        },
      },
      handleScroll: {
        mouseWheel: false,
        pressedMouseMove: false,
        horzTouchDrag: false,
        vertTouchDrag: false,
      },
      handleScale: {
        axisPressedMouseMove: false,
        mouseWheel: false,
        pinch: false,
      },
    });

    chartRef.current = chart;

    // Subscribe to crosshair move
    chart.subscribeCrosshairMove(handleCrosshairMove);

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(chartContainerRef.current);

    // Initial size
    handleResize();

    return () => {
      chart.unsubscribeCrosshairMove(handleCrosshairMove);
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []); // Only run on mount

  // Update series when chart type or data changes
  useEffect(() => {
    if (!chartRef.current) return;

    // Remove existing series
    if (seriesRef.current) {
      chartRef.current.removeSeries(seriesRef.current);
      seriesRef.current = null;
    }

    // Add new series based on chart type
    switch (chartType) {
      case 'candlestick': {
        const candlestickSeries = chartRef.current.addSeries(CandlestickSeries, {
          upColor: CHART_COLORS.upColor,
          downColor: CHART_COLORS.downColor,
          borderUpColor: CHART_COLORS.upColor,
          borderDownColor: CHART_COLORS.downColor,
          wickUpColor: CHART_COLORS.upColor,
          wickDownColor: CHART_COLORS.downColor,
        });

        const candleData: CandlestickData[] = data.ohlc.map(d => ({
          time: d.time as Time,
          open: d.open,
          high: d.high,
          low: d.low,
          close: d.close,
        }));

        candlestickSeries.setData(candleData);
        seriesRef.current = candlestickSeries;
        break;
      }

      case 'ohlc': {
        // OHLC bars - using candlestick with different styling (hollow candles)
        const ohlcSeries = chartRef.current.addSeries(CandlestickSeries, {
          upColor: 'transparent',
          downColor: 'transparent',
          borderUpColor: CHART_COLORS.upColor,
          borderDownColor: CHART_COLORS.downColor,
          wickUpColor: CHART_COLORS.upColor,
          wickDownColor: CHART_COLORS.downColor,
        });

        const ohlcData: CandlestickData[] = data.ohlc.map(d => ({
          time: d.time as Time,
          open: d.open,
          high: d.high,
          low: d.low,
          close: d.close,
        }));

        ohlcSeries.setData(ohlcData);
        seriesRef.current = ohlcSeries;
        break;
      }

      case 'line': {
        const lineSeries = chartRef.current.addSeries(LineSeries, {
          color: CHART_COLORS.lineColor,
          lineWidth: 2,
          crosshairMarkerVisible: true,
          crosshairMarkerRadius: 4,
          crosshairMarkerBorderColor: CHART_COLORS.lineColor,
          crosshairMarkerBackgroundColor: CHART_COLORS.background,
        });

        const lineData: LWLineData[] = data.line.map(d => ({
          time: d.time as Time,
          value: d.value,
        }));

        lineSeries.setData(lineData);
        seriesRef.current = lineSeries;
        break;
      }

      case 'area': {
        const areaSeries = chartRef.current.addSeries(AreaSeries, {
          topColor: CHART_COLORS.areaTopColor,
          bottomColor: CHART_COLORS.areaBottomColor,
          lineColor: CHART_COLORS.lineColor,
          lineWidth: 2,
          crosshairMarkerVisible: true,
          crosshairMarkerRadius: 4,
          crosshairMarkerBorderColor: CHART_COLORS.lineColor,
          crosshairMarkerBackgroundColor: CHART_COLORS.background,
        });

        const areaData: LWAreaData[] = data.area.map(d => ({
          time: d.time as Time,
          value: d.value,
        }));

        areaSeries.setData(areaData);
        seriesRef.current = areaSeries;
        break;
      }
    }

    // Fit content
    chartRef.current.timeScale().fitContent();
  }, [chartType, data]);

  return (
    <div
      ref={chartContainerRef}
      id="stock-chart"
      data-show-name={showName}
      className="w-full h-full min-h-[400px]"
    />
  );
}

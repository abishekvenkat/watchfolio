'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChartType } from '@/types';

interface ChartTypeSelectorProps {
  value: ChartType;
  onChange: (value: ChartType) => void;
}

const chartTypeOptions: { value: ChartType; label: string; shortLabel: string }[] = [
  { value: 'candlestick', label: 'Candlestick', shortLabel: 'CANDLE' },
  { value: 'line', label: 'Line', shortLabel: 'LINE' },
  { value: 'ohlc', label: 'OHLC Bars', shortLabel: 'OHLC' },
  { value: 'area', label: 'Area', shortLabel: 'AREA' },
];

export default function ChartTypeSelector({ value, onChange }: ChartTypeSelectorProps) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as ChartType)}>
      <SelectTrigger className="w-[140px] h-8 bg-terminal-dark border-terminal-border text-terminal-text text-xs uppercase tracking-wider focus:ring-terminal-amber/30 focus:border-terminal-amber">
        <SelectValue placeholder="Chart Type" />
      </SelectTrigger>
      <SelectContent className="bg-terminal-panel border-terminal-border">
        {chartTypeOptions.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="text-terminal-text text-xs uppercase tracking-wider focus:bg-terminal-amber/10 focus:text-terminal-amber cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-sm bg-current opacity-50" />
              <span>{option.label}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

'use client';

import { useState } from 'react';
import html2canvas from 'html2canvas';

interface ExportButtonProps {
  showName: string;
  chartContainerId?: string;
}

export default function ExportButton({ showName, chartContainerId = 'chart-export-container' }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);

    try {
      const element = document.getElementById(chartContainerId);
      if (!element) {
        console.error('Chart container not found');
        return;
      }

      const canvas = await html2canvas(element, {
        backgroundColor: '#0a0a0a',
        scale: 2,
        logging: false,
        useCORS: true,
      });

      const link = document.createElement('a');
      const filename = `${showName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-watchfolio.png`;
      link.download = filename;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={isExporting}
      className="terminal-button-secondary h-8 px-4 rounded text-xs uppercase tracking-wider flex items-center gap-2 transition-all disabled:opacity-50"
    >
      {isExporting ? (
        <>
          <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Exporting...</span>
        </>
      ) : (
        <>
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span>Export PNG</span>
        </>
      )}
    </button>
  );
}

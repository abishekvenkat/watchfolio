export default function Footer() {
  return (
    <footer className="border-t border-terminal-border bg-terminal-dark py-3 mt-auto relative z-10">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Left side - Data source */}
          <div className="flex items-center gap-4 text-[10px] text-terminal-muted uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <span>Data Source:</span>
              <a
                href="https://seriesgraph.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-terminal-amber hover:text-terminal-amber/80 transition-colors"
              >
                SeriesGraph.com
              </a>
            </div>
            <span className="text-terminal-border hidden md:inline">|</span>
            <div className="hidden md:flex items-center gap-2">
              <span>Charts:</span>
              <span className="text-terminal-text/60">TradingView Lightweight</span>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4 text-[10px] text-terminal-muted uppercase tracking-wider">
            <span>WATCHFOLIO 2025</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

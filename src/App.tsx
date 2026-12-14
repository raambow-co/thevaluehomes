import React, { useCallback, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { BrickByBrickCanvas } from './components/BrickByBrickCanvas';
import { NotifyForm } from './components/NotifyForm';
import type { MasonryStats } from './types/masonry';

export const App: React.FC = () => {
  const [stats, setStats] = useState<MasonryStats>({
    placedCount: 0,
    totalCount: 46,
    phase: 'building',
  });
  const [replaySignal, setReplaySignal] = useState<number>(0);

  const handleProgress = useCallback((nextStats: MasonryStats) => {
    setStats(nextStats);
  }, []);

  const progressPercent =
    stats.totalCount > 0
      ? Math.round((stats.placedCount / stats.totalCount) * 100)
      : 0;

  return (
    <div className="page-shell">
      {/* Subtle top architectural hairline */}
      <header className="top-bar">
        <div className="top-bar-inner">
          <span className="brand-tag">SRI HRITI CONSTRUCTIONS</span>
          <span className="status-pill">
            <span className="status-dot" aria-hidden="true" />
            <span>COMING SOON</span>
          </span>
        </div>
      </header>

      <main className="main-stage">
        {/* Official Brand Logo on pure white */}
        <div className="logo-lockup">
          <img
            src="/logo.jpg"
            alt="Value Homes by Sri Hriti Constructions"
            className="brand-logo"
          />
        </div>

        {/* Minimal Launching Soon Headline */}
        <section className="hero-copy" aria-labelledby="launch-heading">
          <h1 id="launch-heading" className="hero-title">
            Website Launching <span className="hero-title-accent">Soon</span>
          </h1>
          <p className="hero-subtitle">
            Thoughtfully engineered residences of enduring quality — taking shape one detail at a time.
          </p>
        </section>

        {/* Brick-by-Brick Animation Section Below */}
        <section className="masonry-stage" aria-label="Brick by brick animation">
          <BrickByBrickCanvas
            onProgress={handleProgress}
            replaySignal={replaySignal}
          />

          <div className="brick-by-brick-caption">
            <div className="caption-row">
              <span className="caption-line" aria-hidden="true" />
              <span className="caption-label">BRICK BY BRICK</span>
              <span className="caption-line" aria-hidden="true" />
            </div>

            <div className="progress-meta">
              <div className="progress-track" aria-hidden="true">
                <div
                  className="progress-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="progress-actions">
                <span className="progress-text">
                  {stats.phase === 'complete'
                    ? 'Foundation & structure complete'
                    : `Laying ${stats.placedCount} of ${stats.totalCount} bricks`}
                </span>
                <button
                  type="button"
                  onClick={() => setReplaySignal((s) => s + 1)}
                  className="replay-btn"
                  title="Replay brick animation"
                >
                  <RotateCcw size={12} strokeWidth={2} />
                  <span>Replay</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Minimal Launch Notification */}
        <section className="notify-section" aria-label="Launch notification">
          <NotifyForm />
        </section>
      </main>

      <footer className="site-footer">
        <p>© {new Date().getFullYear()} Value Homes · By Sri Hriti Constructions</p>
      </footer>
    </div>
  );
};

export default App;

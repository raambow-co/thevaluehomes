import React from 'react';
import { BrickByBrickCanvas } from './components/BrickByBrickCanvas';
import { NotifyForm } from './components/NotifyForm';

export const App: React.FC = () => {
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
          <BrickByBrickCanvas />

          <div className="brick-by-brick-caption">
            <div className="caption-row">
              <span className="caption-line" aria-hidden="true" />
              <span className="caption-label">BRICK BY BRICK</span>
              <span className="caption-line" aria-hidden="true" />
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

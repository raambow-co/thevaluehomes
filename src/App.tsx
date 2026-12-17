import React, { useState } from 'react';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { BrickByBrickCanvas } from './components/BrickByBrickCanvas';
import { NotifyForm } from './components/NotifyForm';
import { ContactUsPage } from './components/ContactUsPage';

type ActiveView = 'home' | 'contact';

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ActiveView>('home');

  return (
    <div className={`page-shell ${activeView === 'contact' ? 'is-contact-view' : ''}`}>
      {/* Subtle top architectural hairline */}
      <header className="top-bar">
        <div className="top-bar-inner">
          <button
            type="button"
            className="brand-tag-btn"
            onClick={() => setActiveView('home')}
          >
            SRI HRITI CONSTRUCTIONS
          </button>

          <nav className="top-nav-actions" aria-label="Page navigation">
            <button
              type="button"
              className={`top-nav-pill ${activeView === 'home' ? 'is-active' : ''}`}
              onClick={() => setActiveView('home')}
            >
              Home
            </button>
            <button
              type="button"
              className={`top-nav-pill top-nav-contact ${
                activeView === 'contact' ? 'is-active' : ''
              }`}
              onClick={() => setActiveView('contact')}
            >
              Contact Us
            </button>
            <span className="status-pill">
              <span className="status-dot" aria-hidden="true" />
              <span>COMING SOON</span>
            </span>
          </nav>
        </div>
      </header>

      {activeView === 'home' ? (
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

          {/* Centered Prominent Contact Us Button + Launch Notification */}
          <section className="notify-section" aria-label="Contact and launch notification">
            <div className="center-cta-wrap">
              <button
                type="button"
                className="hero-contact-btn"
                onClick={() => setActiveView('contact')}
              >
                <MessageSquare size={15} strokeWidth={2.2} />
                <span>Contact Us</span>
                <ArrowRight size={15} strokeWidth={2.2} />
              </button>
            </div>
            <NotifyForm />
          </section>
        </main>
      ) : (
        <main className="contact-main-stage">
          <ContactUsPage onBackHome={() => setActiveView('home')} />
        </main>
      )}

      <footer className="site-footer">
        <p>© {new Date().getFullYear()} Value Homes · By Sri Hriti Constructions</p>
      </footer>
    </div>
  );
};

export default App;

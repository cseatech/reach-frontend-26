import './Footer.css';

export function Footer() {
  return (
    <footer className="mch-footer-wrap">
      <div className="mch-footer-card">
        <div className="mch-footer-grid">
          {/* Column 1: Brand, Tag & Socials */}
          <div className="mch-col mch-col--brand">
            <h2 className="mch-brand-title">REACH &apos;27</h2>
            <span className="mch-brand-pill">CSEA &middot; CEG</span>
            <p className="mch-brand-desc">
              The annual outreach technical symposium of the Computer Science and Engineering
              Association, College of Engineering, Guindy.
            </p>

            <div className="mch-socials">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="mch-social-btn"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="mch-social-btn"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a
                href="mailto:reach@cseaceg.org.in"
                aria-label="Email"
                className="mch-social-btn"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Explore Links */}
          <div className="mch-col mch-col--links">
            <h3 className="mch-heading">EXPLORE</h3>
            <ul className="mch-nav-list">
              <li><a href="#home">Home</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#events">Events</a></li>
              <li><a href="#sponsors">Sponsors</a></li>
              <li><a href="#developers">Developers</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>

          {/* Column 3: Venue Map & Coordinates */}
          <div className="mch-col mch-col--venue">
            <h3 className="mch-heading">VENUE</h3>

            <div className="mch-map-frame">
              <iframe
                title="College of Engineering, Guindy Location"
                src="https://www.google.com/maps?q=College+of+Engineering+Guindy,+Anna+University,+Chennai&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="mch-map-iframe"
              />
            </div>

            <div className="mch-venue-bar">
              <div className="mch-coords">
                <span className="mch-coords-label">COORDINATES</span>
                <span className="mch-coords-val">13.0125&deg; N, 80.2355&deg; E</span>
              </div>

              <a
                href="https://maps.google.com/?q=College+of+Engineering+Guindy+Anna+University+Chennai"
                target="_blank"
                rel="noreferrer"
                className="mch-directions-btn"
              >
                GET DIRECTIONS &rarr;
              </a>
            </div>
          </div>
        </div>

        {/* Glowing Molten Horizon Line */}
        <div className="mch-ember-divider" aria-hidden="true" />

        {/* Copyright Strip */}
        <div className="mch-bottom">
          <p>&copy; 2027 CSEA-CEG &middot; ALL RIGHTS RESERVED</p>
        </div>
      </div>
    </footer>
  );
}
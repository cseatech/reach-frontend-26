interface EventHighlightsSectionProps {
  onExploreEvents?: () => void;
}

export function EventHighlightsSection({ onExploreEvents: _ }: EventHighlightsSectionProps) {
  return (
    <section className="section" id="events">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">EVENT HIGHLIGHTS</h2>
        </div>

        <div className="cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          <article className="stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.85rem', padding: '2.25rem 1.5rem' }}>
            <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: 'rgba(242, 169, 60, 0.14)', border: '1px solid var(--rust-copper)', display: 'grid', placeItems: 'center', color: 'var(--marigold)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" /></svg>
            </div>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--warm-bone)' }}>February 19-21, 2026</h3>
            <p style={{ color: 'var(--warm-bone-muted)', fontSize: '0.92rem' }}>Three days of immersive experiences</p>
          </article>

          <article className="stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.85rem', padding: '2.25rem 1.5rem' }}>
            <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: 'rgba(242, 169, 60, 0.14)', border: '1px solid var(--rust-copper)', display: 'grid', placeItems: 'center', color: 'var(--marigold)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
            </div>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--warm-bone)' }}>CEG, Anna University</h3>
            <p style={{ color: 'var(--warm-bone-muted)', fontSize: '0.92rem' }}>Guindy - Chennai, Tamil Nadu</p>
          </article>

          <article className="stat-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.85rem', padding: '2.25rem 1.5rem' }}>
            <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: 'rgba(242, 169, 60, 0.14)', border: '1px solid var(--rust-copper)', display: 'grid', placeItems: 'center', color: 'var(--marigold)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
            </div>
            <h3 style={{ fontSize: '1.2rem', color: 'var(--warm-bone)' }}>1500+ Attendees</h3>
            <p style={{ color: 'var(--warm-bone-muted)', fontSize: '0.92rem' }}>Industry experts, leaders &amp; innovators</p>
          </article>
        </div>
      </div>
    </section>
  );
}

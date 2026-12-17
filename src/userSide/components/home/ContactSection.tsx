import './ReachHome.css';

const CONTACTS = [
  { name: 'Jaison JV', role: 'CHAIRPERSON', phone: '+91 90256 01119', email: 'chairman@abacus.org.in' },
  { name: 'Varsha S', role: 'CHAIRPERSON', phone: '+91 80562 46330', email: 'chairman@abacus.org.in' },
  { name: 'Nethra B', role: 'VICE CHAIRPERSON', phone: '+91 63812 02110', email: 'vicechairman@abacus.org.in' },
  { name: 'Dhanush T', role: 'VICE CHAIRPERSON', phone: '+91 81248 68540', email: 'vicechairman@abacus.org.in' },
  { name: 'Roopa Varshini R', role: 'GENERAL SECRETARY', phone: '+91 90926 15584', email: 'generalsecretary@abacus.org.in' },
];

export function ContactSection() {
  return (
    <section className="section" id="contact">
      <div className="container">
        <div className="section-header" style={{ gap: '0.75rem' }}>
          <h2 className="section-title">CONTACT US</h2>
          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.8rem',
              letterSpacing: '0.16em',
              color: 'var(--marigold)',
            }}
          >
            REACH OUT
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
          }}
        >
          {CONTACTS.map((c) => (
            <article key={c.name} className="stat-card">
              <h3 style={{ fontSize: '1.05rem', color: 'var(--warm-bone)', marginBottom: '0.25rem' }}>
                {c.name}
              </h3>
              <p
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.72rem',
                  letterSpacing: '0.08em',
                  color: 'var(--marigold)',
                  marginBottom: '0.6rem',
                }}
              >
                {c.role}
              </p>
              <p style={{ color: 'var(--warm-bone-muted)', fontSize: '0.85rem' }}>{c.phone}</p>
              <p style={{ color: 'var(--warm-bone-muted)', fontSize: '0.8rem', wordBreak: 'break-word' }}>
                {c.email}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
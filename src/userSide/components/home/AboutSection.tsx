export function AboutSection() {
  return (
    <section className="stats-strip" id="about">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '1.5rem' }}>
          <h2 className="section-title">ABOUT</h2>
        </div>

        <div className="about-cards-grid">
          <article className="about-bg-card">
            <h3 style={{ textAlign: 'center', color: 'var(--marigold)', letterSpacing: '0.12em' }}>ABOUT REACH</h3>
            <p>
              Reach is an intra-college symposium hosted by the Department of Computer Science. It is
              conducted with the notion of aggrandizing the intellect and kindling the passion for
              computer science in budding engineers. Reach promotes inter-department collaboration and
              interdisciplinary activities. Apart from technical events, it focuses on other
              nontechnical events to maintain the perfect equilibrium between tech and non-tech
              events. This year, we have decided to have the events around Digital Well-being. Reach
              &apos;26 is about to blossom afresh on 25th and 26th of September, 2026. Encompassing
              multifarious events, this version has the benchmark features to enthrall the multitude,
              albeit in a sustainable manner. Every experience brings a greater clarity of vision and
              thus with the past experiences, Reach &apos;26 is all set to reach further horizons.
            </p>
          </article>
          <article className="about-bg-card">
            <h3 style={{ textAlign: 'center', color: 'var(--marigold)', letterSpacing: '0.12em' }}>ABOUT CSEA</h3>
            <p>
              The Computer Science and Engineering Association (CSEA) of College of Engineering
              Guindy is an association with a legacy of more than 35 years, established for the
              primary goal of Knowledge Advancement. Being the brainchild of Department of Computer
              Science and Engineering (DCSE) of CEG, one of the oldest engineering colleges of the
              country, the association ensures that the role of technocrats and specialists in
              various industries is implied.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

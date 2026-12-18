import type { FC } from 'react';
import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import abacus27Logo from '../../../assets/abacus-27-logo.png';
import TextType from '../general/TextType';
import './AbacusSection.css';

const SUBTITLE_TEXT = 'The premier technical symposium celebrating innovation and excellence';

const PARAGRAPH_1_PREFIX = "Abacus'27 ";
const PARAGRAPH_1_TEXT =
  "is the conglomeration of the brightest minds enhancing the participant's knowledge and creative potentials. The 3-day annual symposium showcases 15+ events and flagship contests of crystal gazing technology. Abacus's coverage and deliberations of earlier symposia have been a grand success with insatiable thirst for technological development rejuvenating the technology with innovation. This year, Abacus is back offline on a grander scale with an innovative edge to all the events.";

const PARAGRAPH_2_TEXT =
  'Join us for competitions, workshops, and panel discussions that bridge academia and industry. Expect hands-on sessions, live demonstrations, and networking opportunities designed to expand horizons and spark new collaborations.';

/** Editorial Abacus'27 overview section with sequential GPU-composited TextType reveal. */
export const AbacusSection: FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState(0);
  const effectiveStage = prefersReducedMotion ? 3 : stage;

  return (
    <section className="abacus-section" aria-labelledby="abacus-27-heading">
      <div className="abacus-section__inner">
        <h1 id="abacus-27-heading" className="abacus-sr-only">
          About Abacus&apos;27
        </h1>

        <header className="abacus-section__intro">
          <span className="abacus-section__accent-bar" aria-hidden="true" />
          <div className="about-type-slot about-type-slot--subtitle">
            <p className="about-type-ghost abacus-section__subtitle" aria-hidden="true">
              {SUBTITLE_TEXT}
            </p>
            <TextType
              as="p"
              text={SUBTITLE_TEXT}
              typingSpeed={28}
              loop={false}
              typeEffect="fade"
              cursorStyle="bar"
              cursorColor="#F2A93C"
              cursorClassName="about-type-cursor"
              cursorGlide
              cursorBlinkDuration={0.45}
              mistakes={0}
              startOnVisible
              showCursor={effectiveStage === 0}
              onFinish={() => setStage((prev) => Math.max(prev, 1))}
              className="abacus-section__subtitle about-text-type"
            />
          </div>
        </header>

        <div className="abacus-section__grid">
          <figure className="abacus-logo-card">
            <img
              src={abacus27Logo}
              alt="Abacus'27 Official Logo"
              loading="lazy"
              decoding="async"
              className="abacus-logo-card__img"
              draggable={false}
            />
          </figure>

          <div className="abacus-copy">
            <div className="about-type-slot">
              <p className="about-type-ghost abacus-copy__paragraph" aria-hidden="true">
                <strong className="abacus-copy__brand">Abacus&apos;27</strong> {PARAGRAPH_1_TEXT}
              </p>
              {effectiveStage >= 1 && (
                <TextType
                  as="p"
                  prefix={PARAGRAPH_1_PREFIX}
                  prefixColor="#F2A93C"
                  text={PARAGRAPH_1_TEXT}
                  variableSpeed={{ min: 9, max: 20 }}
                  loop={false}
                  typeEffect="fade"
                  cursorStyle="bar"
                  cursorColor="#F2A93C"
                  cursorClassName="about-type-cursor"
                  cursorGlide
                  cursorBlinkDuration={0.45}
                  mistakes={0}
                  startOnVisible
                  showCursor={effectiveStage === 1}
                  onFinish={() => setStage((prev) => Math.max(prev, 2))}
                  className="abacus-copy__paragraph about-text-type"
                />
              )}
            </div>

            <div className="about-type-slot">
              <p className="about-type-ghost abacus-copy__paragraph" aria-hidden="true">
                {PARAGRAPH_2_TEXT}
              </p>
              {effectiveStage >= 2 && (
                <TextType
                  as="p"
                  text={PARAGRAPH_2_TEXT}
                  variableSpeed={{ min: 10, max: 22 }}
                  loop={false}
                  typeEffect="fade"
                  cursorStyle="bar"
                  cursorColor="#F2A93C"
                  cursorClassName="about-type-cursor"
                  cursorGlide
                  cursorBlinkDuration={0.45}
                  mistakes={0}
                  startOnVisible
                  showCursor={effectiveStage === 2}
                  onFinish={() => setStage((prev) => Math.max(prev, 3))}
                  className="abacus-copy__paragraph about-text-type"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

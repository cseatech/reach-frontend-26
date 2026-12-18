import type { FC } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import abacus27Logo from '../../../assets/abacus-27-logo.png';
import PaperCrumple from '../general/PaperCrumple';
import TextType from '../general/TextType';
import './AbacusSection.css';

const SUBTITLE_TEXT = 'The premier technical symposium celebrating innovation and excellence';

const PARAGRAPH_1_PREFIX = "Abacus'27 ";
const PARAGRAPH_1_TEXT =
  "is the conglomeration of the brightest minds enhancing the participant's knowledge and creative potentials. The 3-day annual symposium showcases 15+ events and flagship contests of crystal gazing technology. Abacus's coverage and deliberations of earlier symposia have been a grand success with insatiable thirst for technological development rejuvenating the technology with innovation. This year, Abacus is back offline on a grander scale with an innovative edge to all the events.";

const PARAGRAPH_2_TEXT =
  'Join us for competitions, workshops, and panel discussions that bridge academia and industry. Expect hands-on sessions, live demonstrations, and networking opportunities designed to expand horizons and spark new collaborations.';

const PAPER_BACK_COLOR: [number, number, number] = [0.227, 0.145, 0.106];

/** Composites the transparent Abacus'27 emblem onto an opaque tactile print card texture. */
function compositeAbacusPoster(
  image: HTMLImageElement,
  onReady: (url: string, revoke?: () => void) => void,
) {
  const size = 960;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep Charred Clay radial base
  const baseGrad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.44,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.72,
  );
  baseGrad.addColorStop(0, '#2B1B14');
  baseGrad.addColorStop(1, '#1E120D');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle warm ember vignette behind the artwork
  const emberGlow = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.55,
  );
  emberGlow.addColorStop(0, 'rgba(216, 64, 44, 0.14)');
  emberGlow.addColorStop(0.55, 'rgba(242, 169, 60, 0.05)');
  emberGlow.addColorStop(1, 'rgba(30, 18, 13, 0)');
  ctx.fillStyle = emberGlow;
  ctx.fillRect(0, 0, size, size);

  // Crisp Rust Copper editorial frame inset 26px from sheet edges
  const inset = 26;
  const frameSpan = size - inset * 2;
  ctx.strokeStyle = '#8C4A2F';
  ctx.lineWidth = 2;
  ctx.strokeRect(inset, inset, frameSpan, frameSpan);

  // Subtle Marigold registration corner ticks
  const tickLen = 22;
  ctx.strokeStyle = 'rgba(242, 169, 60, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  // Top-left
  ctx.moveTo(inset, inset + tickLen);
  ctx.lineTo(inset, inset);
  ctx.lineTo(inset + tickLen, inset);
  // Top-right
  ctx.moveTo(size - inset - tickLen, inset);
  ctx.lineTo(size - inset, inset);
  ctx.lineTo(size - inset, inset + tickLen);
  // Bottom-right
  ctx.moveTo(size - inset, size - inset - tickLen);
  ctx.lineTo(size - inset, size - inset);
  ctx.lineTo(size - inset - tickLen, size - inset);
  // Bottom-left
  ctx.moveTo(inset + tickLen, size - inset);
  ctx.lineTo(inset, size - inset);
  ctx.lineTo(inset, size - inset - tickLen);
  ctx.stroke();

  // Centered Abacus'27 artwork with ~15% breathing room inside frame
  const maxArtSpan = frameSpan * 0.7;
  const naturalW = image.naturalWidth || maxArtSpan;
  const naturalH = image.naturalHeight || maxArtSpan;
  const drawScale = Math.min(maxArtSpan / naturalW, maxArtSpan / naturalH);
  const drawW = naturalW * drawScale;
  const drawH = naturalH * drawScale;
  ctx.drawImage(image, (size - drawW) / 2, (size - drawH) / 2, drawW, drawH);

  if (typeof canvas.toBlob === 'function') {
    canvas.toBlob((blob) => {
      if (!blob) {
        onReady(canvas.toDataURL('image/png'));
        return;
      }
      const url = URL.createObjectURL(blob);
      onReady(url, () => URL.revokeObjectURL(url));
    }, 'image/png');
    return;
  }

  onReady(canvas.toDataURL('image/png'));
}

/** Editorial Abacus'27 overview section with sequential GPU-composited TextType reveal. */
export const AbacusSection: FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [posterCardUrl, setPosterCardUrl] = useState('');
  const [isLogoOpen, setIsLogoOpen] = useState(false);
  const [isStageInView, setIsStageInView] = useState(true);
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false,
  );
  const paperStageRef = useRef<HTMLDivElement>(null);
  const effectiveStage = prefersReducedMotion ? 3 : stage;

  useEffect(() => {
    let cancelled = false;
    let revokeTextureUrl: (() => void) | undefined;
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      if (cancelled) return;
      compositeAbacusPoster(image, (url, revoke) => {
        if (cancelled) {
          revoke?.();
          return;
        }
        revokeTextureUrl = revoke;
        setPosterCardUrl(url);
      });
    };
    image.src = abacus27Logo;

    return () => {
      cancelled = true;
      revokeTextureUrl?.();
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const media = window.matchMedia('(max-width: 639px)');
    const handleChange = () => setIsCompactViewport(media.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const el = paperStageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStageInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleUnfoldComplete = useCallback(() => {
    setIsLogoOpen(true);
  }, []);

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
              cursorGlide={false}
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
          <div className="about-paper-wrap">
            <div
              ref={paperStageRef}
              className={[
                'about-paper-stage',
                isLogoOpen ? 'about-paper-stage--floating' : '',
                !isStageInView ? 'about-paper-stage--paused' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {posterCardUrl && (
                <PaperCrumple
                  src={posterCardUrl}
                  alt="Abacus'27 Official Logo"
                  width={320}
                  height={320}
                  sceneHeight={isCompactViewport ? 350 : 420}
                  rotation={-2.5}
                  unfoldOnView
                  initialCrumple={0.95}
                  unfoldDuration={1.3}
                  unfoldDelay={120}
                  flagWave
                  flagGustDuration={2.6}
                  flagPauseDuration={2.4}
                  paperColor={PAPER_BACK_COLOR}
                  onUnfoldComplete={handleUnfoldComplete}
                />
              )}
            </div>
            <div
              className={[
                'about-paper-shadow',
                isLogoOpen ? 'about-paper-shadow--floating' : '',
                !isStageInView ? 'about-paper-shadow--paused' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-hidden="true"
            />
          </div>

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
                  typingSpeed={26}
                  charsPerTick={2}
                  loop={false}
                  typeEffect="fade"
                  cursorStyle="bar"
                  cursorColor="#F2A93C"
                  cursorClassName="about-type-cursor"
                  cursorGlide={false}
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
                  typingSpeed={26}
                  charsPerTick={2}
                  loop={false}
                  typeEffect="fade"
                  cursorStyle="bar"
                  cursorColor="#F2A93C"
                  cursorClassName="about-type-cursor"
                  cursorGlide={false}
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

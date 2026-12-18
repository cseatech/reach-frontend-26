import type { ComponentPropsWithoutRef, CSSProperties, ElementType, ReactNode, Ref } from 'react';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { gsap } from 'gsap';
import './TextType.css';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export type TextTypeCursorStyle = 'character' | 'bar' | 'block' | 'underscore';
export type TextTypeDeleteMode = 'backspace' | 'select';
export type TextTypeEffect = 'none' | 'fade' | 'blur' | 'rise';

export interface TextTypeVariableSpeed {
  min: number;
  max: number;
}

export interface TextTypeOwnProps<T extends ElementType = 'div'> {
  text: string | string[];
  as?: T;
  typingSpeed?: number;
  charsPerTick?: number;
  initialDelay?: number;
  pauseDuration?: number;
  deletingSpeed?: number;
  deleteMode?: TextTypeDeleteMode;
  loop?: boolean;
  className?: string;
  showCursor?: boolean;
  hideCursorWhileTyping?: boolean;
  cursorStyle?: TextTypeCursorStyle;
  cursorCharacter?: string;
  cursorColor?: string;
  cursorClassName?: string;
  cursorBlinkDuration?: number;
  cursorGlide?: boolean;
  typeEffect?: TextTypeEffect;
  mistakes?: number;
  prefix?: string;
  prefixColor?: string;
  textColors?: string[];
  variableSpeed?: TextTypeVariableSpeed;
  onSentenceComplete?: (sentence: string, index: number) => void;
  onFinish?: () => void;
  startOnVisible?: boolean;
  reverseMode?: boolean;
}

export type TextTypeProps<T extends ElementType = 'div'> = TextTypeOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof TextTypeOwnProps<T>>;

interface TypoState {
  plan: string[];
  tail: string[];
  fixing: boolean;
}

const NEIGHBORS: Record<string, string> = {
  a: 'qwsz',
  b: 'vghn',
  c: 'xdfv',
  d: 'serfcx',
  e: 'wsdr',
  f: 'drtgvc',
  g: 'ftyhbv',
  h: 'gyujnb',
  i: 'ujko',
  j: 'huikmn',
  k: 'jiolm',
  l: 'kop',
  m: 'njk',
  n: 'bhjm',
  o: 'iklp',
  p: 'ol',
  q: 'wa',
  r: 'edft',
  s: 'awedxz',
  t: 'rfgy',
  u: 'yhji',
  v: 'cfgb',
  w: 'qase',
  x: 'zsdc',
  y: 'tghu',
  z: 'asx',
  0: '9p',
  1: '2q',
  2: '13w',
  3: '24e',
  4: '35r',
  5: '46t',
  6: '57y',
  7: '68u',
  8: '79i',
  9: '80o',
};

const TRAILING_FADE_CHAR_COUNT = 3;

const graphemes = (value: string): string[] => {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(value), (part) => part.segment);
  }
  return Array.from(value);
};

const typoFor = (char: string): string | null => {
  const keys = NEIGHBORS[char.toLowerCase()];
  if (!keys) return null;
  const pick = keys[Math.floor(Math.random() * keys.length)];
  return char === char.toLowerCase() ? pick : pick.toUpperCase();
};

const TextType = <T extends ElementType = 'div'>({
  text,
  as,
  typingSpeed = 50,
  charsPerTick = 1,
  initialDelay = 0,
  pauseDuration = 2000,
  deletingSpeed = 30,
  deleteMode = 'backspace',
  loop = true,
  className = '',
  showCursor = true,
  hideCursorWhileTyping = false,
  cursorStyle = 'character',
  cursorCharacter = '|',
  cursorColor = 'currentColor',
  cursorClassName = '',
  cursorBlinkDuration = 0.5,
  cursorGlide = true,
  typeEffect = 'none',
  mistakes = 0,
  prefix = '',
  prefixColor = 'currentColor',
  textColors = [],
  variableSpeed,
  onSentenceComplete,
  onFinish,
  startOnVisible = false,
  reverseMode = false,
  ...props
}: TextTypeProps<T>) => {
  const Component: ElementType = as ?? 'div';
  const [textIndex, setTextIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [selected, setSelected] = useState(0);
  const [typo, setTypo] = useState<TypoState | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isVisible, setIsVisible] = useState(!startOnVisible);
  const [reduceMotion, setReduceMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  );

  const containerRef = useRef<HTMLElement | null>(null);
  const caretRef = useRef<HTMLSpanElement | null>(null);
  const cursorRef = useRef<HTMLSpanElement | null>(null);
  const blinkRef = useRef<HTMLSpanElement | null>(null);
  const blinkTimeline = useRef<gsap.core.Timeline | null>(null);
  const blinkResume = useRef<gsap.core.Tween | null>(null);
  const caretPosition = useRef<{ x: number; y: number } | null>(null);
  const placeCursor = useRef<(instant: boolean) => void>(() => {});
  const lastTypo = useRef(-1);
  const hasFinishedRef = useRef(false);
  const onSentenceCompleteRef = useRef(onSentenceComplete);
  const onFinishRef = useRef(onFinish);

  const textKey = Array.isArray(text) ? text.join('\u0000') : String(text ?? '');
  const textArray = useMemo(() => textKey.split('\u0000'), [textKey]);
  const index = textIndex % textArray.length;
  const chars = useMemo(() => graphemes(textArray[index]), [textArray, index]);
  const total = chars.length;
  const shown = reduceMotion ? total : Math.min(count, total);
  const tickStep = Math.max(1, Math.floor(charsPerTick));
  const minSpeed = variableSpeed?.min ?? typingSpeed;
  const maxSpeed = variableSpeed?.max ?? typingSpeed;
  const pace = (minSpeed + maxSpeed) / 2;
  const glideTime = Math.min(0.18, Math.max(0.06, pace * 0.0016));

  useEffect(() => {
    onSentenceCompleteRef.current = onSentenceComplete;
    onFinishRef.current = onFinish;
  }, [onSentenceComplete, onFinish]);

  useEffect(() => {
    hasFinishedRef.current = false;
  }, [textKey, loop]);

  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return undefined;
    const update = () => setReduceMotion(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!startOnVisible || !containerRef.current) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsVisible(true);
        observer.disconnect();
      },
      { threshold: 0.1 },
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [startOnVisible]);

  // Only drive GSAP blink & offsetLeft/offsetTop positioning when gliding cursor is enabled
  useEffect(() => {
    const blink = blinkRef.current;
    if (!cursorGlide || !showCursor || !blink) return undefined;
    gsap.set(blink, { opacity: 1 });
    if (reduceMotion || cursorBlinkDuration <= 0) return undefined;
    const hold = cursorBlinkDuration * 0.7;
    const fade = cursorBlinkDuration * 0.45;
    const timeline = gsap.timeline({ repeat: -1 });
    timeline
      .to(blink, { opacity: 0, duration: fade, ease: 'sine.inOut' }, hold)
      .to(
        blink,
        { opacity: 1, duration: fade, ease: 'sine.inOut' },
        hold + fade + cursorBlinkDuration * 0.4,
      );
    blinkTimeline.current = timeline;
    return () => {
      timeline.kill();
      blinkResume.current?.kill();
      gsap.killTweensOf(blink);
      blinkTimeline.current = null;
    };
  }, [cursorGlide, showCursor, cursorBlinkDuration, reduceMotion]);

  useIsomorphicLayoutEffect(() => {
    caretPosition.current = null;
  }, [showCursor, cursorGlide]);

  useIsomorphicLayoutEffect(() => {
    if (!cursorGlide) return;
    placeCursor.current = (instant: boolean) => {
      const caret = caretRef.current;
      const cursor = cursorRef.current;
      if (!caret || !cursor) return;
      const x = caret.offsetLeft;
      const y = caret.offsetTop;
      const last = caretPosition.current;
      if (last && Math.abs(last.x - x) < 0.5 && Math.abs(last.y - y) < 0.5) return;
      caretPosition.current = { x, y };
      if (instant || !last || reduceMotion || Math.abs(last.y - y) > 1) {
        gsap.killTweensOf(cursor);
        gsap.set(cursor, { x, y });
      } else {
        gsap.to(cursor, { x, y, duration: glideTime, ease: 'power3.out', overwrite: true });
      }
      const timeline = blinkTimeline.current;
      const blink = blinkRef.current;
      if (instant || !timeline || !blink) return;
      timeline.pause();
      blinkResume.current?.kill();
      gsap.to(blink, { opacity: 1, duration: 0.12, ease: 'power1.out' });
      blinkResume.current = gsap.delayedCall(0.12, () => timeline.restart());
    };
    placeCursor.current(false);
  });

  useEffect(() => {
    const node = containerRef.current;
    if (!cursorGlide || !node || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => placeCursor.current(true));
    observer.observe(node);
    return () => observer.disconnect();
  }, [Component, cursorGlide]);

  useEffect(() => {
    if (!isVisible) return undefined;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    const wait = (ms: number, next: () => void) => {
      timeout = setTimeout(next, ms);
    };
    const speed = () => minSpeed + Math.random() * (maxSpeed - minSpeed);

    if (!isDeleting) {
      if (typo) {
        if (reduceMotion) {
          wait(0, () => setTypo(null));
        } else if (!typo.fixing) {
          if (typo.tail.length < typo.plan.length) {
            wait(speed(), () => setTypo({ ...typo, tail: typo.plan.slice(0, typo.tail.length + 1) }));
          } else {
            wait(260 + Math.random() * 320, () => setTypo({ ...typo, fixing: true }));
          }
        } else if (typo.tail.length) {
          wait(Math.max(45, deletingSpeed), () => setTypo({ ...typo, tail: typo.tail.slice(0, -1) }));
        } else {
          wait(90 + Math.random() * 140, () => setTypo(null));
        }
      } else if (shown < total) {
        const lead = shown === 0 ? initialDelay : 0;
        const nextIdx = reverseMode ? total - shown - 1 : shown;
        const wrong =
          mistakes > 0 && shown > 0 && lastTypo.current !== nextIdx ? typoFor(chars[nextIdx]) : null;
        if (wrong && Math.random() < Math.min(1, mistakes) * 0.16) {
          lastTypo.current = nextIdx;
          const plan = [wrong];
          const follow = chars[reverseMode ? nextIdx - 1 : nextIdx + 1];
          if (follow && follow.trim() && Math.random() < 0.4) plan.push(follow);
          wait(lead + speed(), () => setTypo({ plan, tail: [wrong], fixing: false }));
        } else {
          wait(lead + speed(), () => setCount(Math.min(total, shown + tickStep)));
        }
      } else if (loop || index < textArray.length - 1) {
        wait(pauseDuration, () => setIsDeleting(true));
      } else if (!hasFinishedRef.current) {
        hasFinishedRef.current = true;
        onFinishRef.current?.();
      }
    } else if (shown > 0) {
      if (reduceMotion) {
        wait(0, () => setCount(0));
      } else if (deleteMode === 'select') {
        if (selected < shown) {
          wait(deletingSpeed, () => setSelected(selected + 1));
        } else {
          wait(Math.max(160, deletingSpeed * 8), () => {
            setSelected(0);
            setCount(0);
          });
        }
      } else {
        wait(deletingSpeed, () => setCount(Math.max(0, shown - tickStep)));
      }
    } else {
      wait(0, () => {
        onSentenceCompleteRef.current?.(textArray[index], index);
        lastTypo.current = -1;
        setSelected(0);
        setIsDeleting(false);
        setTextIndex((index + 1) % textArray.length);
      });
    }

    return () => {
      if (timeout !== undefined) clearTimeout(timeout);
    };
  }, [
    isVisible,
    isDeleting,
    shown,
    total,
    chars,
    tickStep,
    selected,
    typo,
    index,
    textArray,
    loop,
    deletingSpeed,
    deleteMode,
    pauseDuration,
    initialDelay,
    minSpeed,
    maxSpeed,
    mistakes,
    reverseMode,
    reduceMotion,
  ]);

  const start = reverseMode ? total - shown : 0;
  const visibleChars = chars.slice(start, start + shown);
  const marked = Math.min(selected, shown);

  let renderedCorrect: ReactNode;
  if (marked > 0) {
    renderedCorrect = visibleChars.map((char, i) => {
      const isMarked = reverseMode ? i < marked : i >= shown - marked;
      return (
        <span
          key={start + i}
          className={isMarked ? 'text-type__char text-type__char--selected' : 'text-type__char'}
        >
          {char}
        </span>
      );
    });
  } else {
    const animateTrail = typeEffect !== 'none' && !reduceMotion && !isDeleting;
    const settledEnd = animateTrail
      ? Math.max(0, visibleChars.length - TRAILING_FADE_CHAR_COUNT)
      : visibleChars.length;
    const settledText = visibleChars.slice(0, settledEnd).join('');
    const trailingChars = visibleChars.slice(settledEnd);
    renderedCorrect = (
      <>
        {settledText ? <span>{settledText}</span> : null}
        {trailingChars.map((char, i) => (
          <span key={start + settledEnd + i} className="text-type__char text-type__char--enter">
            {char}
          </span>
        ))}
      </>
    );
  }

  const mistyped = (typo?.tail ?? []).map((char, i) => (
    <span key={`typo-${i}`} className="text-type__char text-type__char--enter">
      {char}
    </span>
  ));
  if (reverseMode) mistyped.reverse();

  const color = textColors.length ? textColors[index % textColors.length] : 'inherit';
  const typing = shown < total || isDeleting || typo !== null;
  const hideCursor = hideCursorWhileTyping && typing;
  const inlineCursorStyle: CSSProperties | undefined =
    cursorColor && cursorColor !== 'currentColor'
      ? ({
          color: cursorColor,
          '--tt-blink-duration': `${Math.max(0.2, cursorBlinkDuration * 1.9).toFixed(2)}s`,
        } as CSSProperties)
      : ({
          '--tt-blink-duration': `${Math.max(0.2, cursorBlinkDuration * 1.9).toFixed(2)}s`,
        } as CSSProperties);

  const inlineCursorNode =
    showCursor && !cursorGlide && !reduceMotion ? (
      <span
        aria-hidden="true"
        className={`text-type__cursor text-type__cursor--inline text-type__cursor--${cursorStyle} ${hideCursor ? 'text-type__cursor--hidden' : ''} ${cursorClassName}`.trim()}
        style={inlineCursorStyle}
      >
        <span className="text-type__blink">
          {cursorStyle === 'character' ? cursorCharacter : <span className="text-type__shape" />}
        </span>
      </span>
    ) : null;

  const glideCaret = cursorGlide ? (
    <span ref={caretRef} className="text-type__caret">
      {'\u200B'}
    </span>
  ) : null;

  const customCursorColor =
    cursorColor && cursorColor !== 'currentColor' ? { color: cursorColor } : undefined;

  return (
    <Component
      ref={containerRef as Ref<never>}
      className={`text-type ${className}`.trim()}
      {...(props as Record<string, unknown>)}
    >
      <span className="text-type__sr">{prefix + textArray.join(' ')}</span>
      <span className="text-type__content" aria-hidden="true">
        {prefix ? (
          <span className="text-type__prefix" style={{ color: prefixColor }}>
            {prefix}
          </span>
        ) : null}
        {reverseMode && (inlineCursorNode ?? glideCaret)}
        <span style={{ color }}>
          {reverseMode ? mistyped : null}
          {renderedCorrect}
          {!reverseMode ? mistyped : null}
        </span>
        {!reverseMode && (inlineCursorNode ?? glideCaret)}
      </span>
      {showCursor && cursorGlide && !reduceMotion && (
        <span
          ref={cursorRef}
          aria-hidden="true"
          className={`text-type__cursor text-type__cursor--${cursorStyle} ${hideCursor ? 'text-type__cursor--hidden' : ''} ${cursorClassName}`.trim()}
          style={customCursorColor}
        >
          <span ref={blinkRef} className="text-type__blink">
            {cursorStyle === 'character' ? cursorCharacter : <span className="text-type__shape" />}
          </span>
        </span>
      )}
    </Component>
  );
};

export default TextType;

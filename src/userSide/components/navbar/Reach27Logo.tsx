import type { CSSProperties } from 'react';
import { useId, useLayoutEffect, useRef } from 'react';
import { useLavaFlameSync } from './useLavaFlameSync';

export interface Reach27LogoProps {
  paused?: boolean;
  onBoundsChange?: (bounds: { left: number; width: number; right: number }) => void;
}

const REACH27_VIEWBOX = '0 0 1908.3 217.2';
const REACH27_HEIGHT = 217.2;

/** Individual character slices traced from Reach'27-logo.png for wave-floating & lava fill. */
const REACH27_GLYPHS = [
  {
    id: 'R',
    x0: 0,
    width: 242.1,
    xFrac: 0,
    wFrac: 0.126867,
    path: 'M0.3 1.1L1.1 0.2L19.1 0.1L193.1 0.2L204.1 2.9L215.1 9.6L219.4 14.1L223.3 20.1L226.2 27.1L228.2 37.1L228.2 99.1L226.4 107.1L220.8 119.1L217.7 123.1L212 128.1L206.1 131.5L198.1 134.3L183.1 135.1L181.8 136.1L242.1 216.2L241.1 217L236.1 217L171.1 216.9L75.2 89.1L76.1 87.7L166.1 87.3L168.3 85.1L168.9 82.1L168.8 56.1L167.9 52.1L164.1 50.7L61.1 50.7L60 52.1L59.9 57.1L60 216.1L58.1 217L1.1 217.1L0.2 215.1L0 195.1Z',
    clipPath:
      'M0.00124 0.00506L0.00454 0.00092L0.07889 0.00046L0.7976 0.00092L0.84304 0.01335L0.88848 0.0442L0.90624 0.06492L0.92235 0.09254L0.93432 0.12477L0.94259 0.17081L0.94259 0.45626L0.93515 0.49309L0.91202 0.54834L0.89922 0.56676L0.87567 0.58978L0.8513 0.60543L0.81826 0.61832L0.7563 0.62201L0.75093 0.62661L1 0.9954L0.99587 0.99908L0.97522 0.99908L0.70673 0.99862L0.31062 0.41022L0.31433 0.40378L0.68608 0.40193L0.69517 0.3918L0.69765 0.37799L0.69723 0.25829L0.69352 0.23987L0.67782 0.23343L0.25238 0.23343L0.24783 0.23987L0.24742 0.26289L0.24783 0.99494L0.23998 0.99908L0.00454 0.99954L0.00083 0.99033L0 0.89825Z',
  },
  {
    id: 'E',
    x0: 269.5,
    width: 221.5,
    xFrac: 0.141225,
    wFrac: 0.116072,
    path: 'M270.1 0.5L490.1 0.5L490.1 50.3L329.1 51L328.6 108.1L329.1 165.8L490.1 166.3L491 169.1L491 216.1L490.1 216.9L270.1 216.8L269.5 216.1L269.5 11.1ZM346.8 86.1L361.1 85.4L464.1 85.4L465.4 87.1L465.2 132.1L347.1 132.3Z',
    clipPath:
      'M0.00271 0.0023L0.99594 0.0023L0.99594 0.23158L0.26907 0.23481L0.26682 0.4977L0.26907 0.76335L0.99594 0.76565L1 0.77855L1 0.99494L0.99594 0.99862L0.00271 0.99816L0 0.99494L0 0.0511ZM0.34898 0.39641L0.41354 0.39319L0.87856 0.39319L0.88442 0.40101L0.88352 0.6082L0.35034 0.60912Z',
  },
  {
    id: 'A',
    x0: 514,
    width: 282.1,
    xFrac: 0.26935,
    wFrac: 0.147828,
    path: 'M514 216.1L626.2 1.1L631.1 0.1L682.1 0.1L685.1 1.1L692.4 15.1L796.1 216.4L795.1 217L737.1 217.1L733.1 217L732.1 216.3L656.1 67.6L655.1 67.8L653.7 70.1L604.4 165.1L605.1 165.9L607.1 166L670.1 166.3L671.3 167.1L693.2 209.1L696.1 216.5L517.1 217Z',
    clipPath:
      'M0 0.99494L0.39773 0.00506L0.4151 0.00046L0.59589 0.00046L0.60652 0.00506L0.6324 0.06952L1 0.99632L0.99646 0.99908L0.79085 0.99954L0.77667 0.99908L0.77313 0.99586L0.50372 0.31123L0.50018 0.31215L0.49521 0.32274L0.32045 0.76013L0.32294 0.76381L0.33002 0.76427L0.55335 0.76565L0.5576 0.76934L0.63524 0.96271L0.64552 0.99678L0.01099 0.99908Z',
  },
  {
    id: 'C',
    x0: 817.6,
    width: 232.1,
    xFrac: 0.428444,
    wFrac: 0.121627,
    path: 'M830 12.1L837.1 6.7L844.1 2.9L851.1 0.8L857.1 0.1L1012.9 0.1L1018.1 0.8L1026.1 3.6L1032.1 7.1L1038.1 12.1L1043.7 19.1L1048.4 30.1L1049.7 37.1L1049.7 68.1L1049.1 69.6L990.1 69.8L989.5 68.1L989.3 52.1L988.1 50.7L880.1 50.7L877.8 51.1L877.5 53.1L877.4 164.1L878.1 165.8L988.1 166L989.3 165.1L989.4 148.1L990.1 147.2L1048.1 146.9L1049.3 149.1L1049.3 180.1L1048.4 186.1L1043.5 198.1L1040.1 203L1034.1 208.6L1028.1 212.5L1021.1 215.4L1010.1 217.2L856.1 217.2L849.1 216.2L841.1 213.4L830.1 205.9L823.8 198.1L820.6 192.1L818.3 184.1L817.6 175.1L817.7 38.1L821.1 25.1L825.8 17.1Z',
    clipPath:
      'M0.05343 0.05571L0.08402 0.03085L0.11417 0.01335L0.14433 0.00368L0.17019 0.00046L0.84145 0.00046L0.86385 0.00368L0.89832 0.01657L0.92417 0.03269L0.95002 0.05571L0.97415 0.08794L0.9944 0.13858L1 0.17081L1 0.31354L0.99741 0.32044L0.74321 0.32136L0.74063 0.31354L0.73977 0.23987L0.7346 0.23343L0.26928 0.23343L0.25937 0.23527L0.25808 0.24448L0.25765 0.75552L0.26066 0.76335L0.7346 0.76427L0.73977 0.76013L0.7402 0.68186L0.74321 0.67772L0.99311 0.67634L0.99828 0.68646L0.99828 0.82919L0.9944 0.85681L0.97329 0.91206L0.95864 0.93462L0.93279 0.96041L0.90694 0.97836L0.87678 0.99171L0.82938 1L0.16588 1L0.13572 0.9954L0.10125 0.9825L0.05386 0.94797L0.02671 0.91206L0.01293 0.88444L0.00302 0.84761L0 0.80617L0.00043 0.17541L0.01508 0.11556L0.03533 0.07873Z',
  },
  {
    id: 'H',
    x0: 1083.7,
    width: 227.4,
    xFrac: 0.567888,
    wFrac: 0.119164,
    path: 'M1084.1 0.4L1143.1 0.5L1143.4 84.1L1144.1 85.3L1233.1 85.3L1242.5 86.1L1221.1 128L1218.1 132.5L1143.9 133.1L1143.5 216.1L1142.1 217L1085.1 217L1083.7 216.1ZM1252.1 0.4L1308.1 0.2L1310.1 0.2L1310.9 1.1L1311.1 214.1L1311 216.1L1310.1 217L1257.1 217L1252.1 216.9L1251.2 216.1L1251.2 5.1L1251.4 1.1Z',
    clipPath:
      'M0.00176 0.00184L0.26121 0.0023L0.26253 0.3872L0.26561 0.39273L0.65699 0.39273L0.69833 0.39641L0.60422 0.58932L0.59103 0.61004L0.26473 0.6128L0.26297 0.99494L0.25682 0.99908L0.00616 0.99908L0 0.99494ZM0.74055 0.00184L0.98681 0.00092L0.9956 0.00092L0.99912 0.00506L1 0.98573L0.99956 0.99494L0.9956 0.99908L0.76253 0.99908L0.74055 0.99862L0.73659 0.99494L0.73659 0.02348L0.73747 0.00506Z',
  },
  {
    id: 'ap',
    x0: 1345.3,
    width: 59.3,
    xFrac: 0.704973,
    wFrac: 0.031075,
    path: 'M1346.1 0.2L1403.1 0L1404.6 1.1L1403.3 35.1L1383.2 74.1L1377.7 84.1L1376.1 85.2L1346.1 85.2L1345.4 84.1L1345.3 5.1Z',
    clipPath:
      'M0.01349 0.00092L0.9747 0L1 0.00506L0.97808 0.1616L0.63912 0.34116L0.54637 0.3872L0.51939 0.39227L0.01349 0.39227L0.00169 0.3872L0 0.02348Z',
  },
  {
    id: '2',
    x0: 1433.1,
    width: 225.2,
    xFrac: 0.750983,
    wFrac: 0.118011,
    path: 'M1442.1 0.4L1619.1 0.1L1624.1 0.7L1633.1 3.7L1639.1 7L1645.6 12.1L1652.1 21.2L1656.3 33.1L1656.8 92.1L1656.3 99.1L1654.4 106.1L1650.2 114.1L1644.6 121.1L1638.4 126.1L1632.1 129.4L1620.1 132.6L1494.1 132.9L1492.6 136.1L1492.5 164.1L1493.1 165.8L1494.1 166L1503.1 166.2L1657.1 166.2L1658.2 167.1L1658.3 169.1L1658.1 216.3L1656.1 217.2L1437.1 217.1L1434.1 216.9L1433.1 216.1L1433.2 126.1L1437.1 111.1L1443.7 101.1L1449.1 96.2L1461.1 89.9L1472.1 87.7L1595.1 87.5L1597 86.1L1597.7 84.1L1597.7 56.1L1597.2 53.1L1595.1 50.9L1442.1 50.5Z',
    clipPath:
      'M0.03996 0.00184L0.82593 0.00046L0.84813 0.00322L0.8881 0.01703L0.91474 0.03223L0.94361 0.05571L0.97247 0.09761L0.99112 0.15239L0.99334 0.42403L0.99112 0.45626L0.98268 0.48849L0.96403 0.52532L0.93917 0.55755L0.91163 0.58057L0.88366 0.59576L0.83037 0.6105L0.27087 0.61188L0.26421 0.62661L0.26377 0.75552L0.26643 0.76335L0.27087 0.76427L0.31083 0.76519L0.99467 0.76519L0.99956 0.76934L1 0.77855L0.99911 0.99586L0.99023 1L0.01776 0.99954L0.00444 0.99862L0 0.99494L0.00044 0.58057L0.01776 0.51151L0.04707 0.46547L0.07105 0.44291L0.12433 0.4139L0.17318 0.40378L0.71936 0.40285L0.7278 0.39641L0.73091 0.3872L0.73091 0.25829L0.72869 0.24448L0.71936 0.23435L0.03996 0.2325Z',
  },
  {
    id: '7',
    x0: 1692.5,
    width: 215.8,
    xFrac: 0.886915,
    wFrac: 0.113085,
    path: 'M1908.1 0.5L1908.3 52.1L1789.8 203.1L1778.1 216.9L1710.1 216.9L1708.8 216.1L1732.1 185.1L1839.6 51.1L1693.1 50.3L1692.5 48.1L1692.9 1.1L1695.1 0.2L1708.1 0.1Z',
    clipPath:
      'M0.99907 0.0023L1 0.23987L0.45088 0.93508L0.39666 0.99862L0.08156 0.99862L0.07553 0.99494L0.1835 0.85221L0.68165 0.23527L0.00278 0.23158L0 0.22145L0.00185 0.00506L0.01205 0.00092L0.07229 0.00046Z',
  },
] as const;

/**
 * Single-line REACH'27 geometric stencil logo with untouched lava wave,
 * static GPU-cached outer warm aura, subtle specular glint, and 60 FPS staggered wave float.
 */
export function Reach27Logo({ paused = false, onBoundsChange }: Reach27LogoProps) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const boundsCallbackRef = useRef(onBoundsChange);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const clipPrefix = `reach27-${uid}`;
  const auraGradId = `reach27-aura-${uid}`;

  useLayoutEffect(() => {
    boundsCallbackRef.current = onBoundsChange;
  });

  useLavaFlameSync(true, true, paused, boxRef, canvasRefs, REACH27_GLYPHS.length, REACH27_GLYPHS);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;

    const report = () => {
      const width = box.getBoundingClientRect().width || box.clientWidth;
      if (width > 0) {
        boundsCallbackRef.current?.({ left: 0, width, right: width });
      }
    };

    report();
    const ro = new ResizeObserver(report);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  return (
    <span ref={boxRef} className="reach-wordmark__box" aria-hidden="true">
      <svg className="reach-wordmark__defs" aria-hidden="true" focusable="false">
        <defs>
          {REACH27_GLYPHS.map((glyph, index) => (
            <clipPath key={glyph.id} id={`${clipPrefix}-${index}`} clipPathUnits="objectBoundingBox">
              <path d={glyph.clipPath} clipRule="evenodd" />
            </clipPath>
          ))}
        </defs>
      </svg>

      {/* Static, non-animating sibling silhouette aura cached once by GPU */}
      <span className="reach-wordmark__aura" aria-hidden="true">
        <svg
          viewBox={REACH27_VIEWBOX}
          className="reach-wordmark__aura-svg"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id={auraGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D8402C" />
              <stop offset="50%" stopColor="#F2A93C" />
              <stop offset="100%" stopColor="#D8402C" />
            </linearGradient>
          </defs>
          {REACH27_GLYPHS.map((glyph) => (
            <path key={glyph.id} d={glyph.path} fill={`url(#${auraGradId})`} fillRule="evenodd" />
          ))}
        </svg>
      </span>

      {/* Pure filter-free staggered wave-floating glyphs */}
      {REACH27_GLYPHS.map((glyph, index) => {
        const clipUrl = `url(#${clipPrefix}-${index})`;
        return (
          <span
            key={glyph.id}
            className="reach-wordmark__char"
            style={
              {
                left: `${(glyph.xFrac * 100).toFixed(4)}%`,
                width: `${(glyph.wFrac * 100).toFixed(4)}%`,
                '--char-index': index,
              } as CSSProperties
            }
          >
            <span
              className="reach-wordmark__clip"
              style={{
                clipPath: clipUrl,
                WebkitClipPath: clipUrl,
              }}
            >
              <canvas
                ref={(el) => {
                  canvasRefs.current[index] = el;
                }}
                className="reach-wordmark__canvas"
                aria-hidden="true"
              />
              <span
                className="reach-wordmark__shine-stage"
                style={{
                  left: `${((-glyph.xFrac / glyph.wFrac) * 100).toFixed(4)}%`,
                  width: `${((1 / glyph.wFrac) * 100).toFixed(4)}%`,
                }}
                aria-hidden="true"
              >
                <span className="reach-wordmark__shine-beam" />
              </span>
            </span>

            <svg
              viewBox={`${glyph.x0} 0 ${glyph.width} ${REACH27_HEIGHT}`}
              className="reach-wordmark__outline"
              aria-hidden="true"
              focusable="false"
              preserveAspectRatio="none"
            >
              <path
                d={glyph.path}
                fill="none"
                fillRule="evenodd"
                stroke="#F2A93C"
                strokeWidth={0.95}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </span>
        );
      })}
    </span>
  );
}

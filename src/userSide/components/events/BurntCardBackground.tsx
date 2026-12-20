import React, { useEffect, useState } from 'react';
import {
  createBurntParchmentCanvas,
  type TextBounds,
} from '../general/burntPaperUtils';
interface BurntCardBackgroundProps {
  children: React.ReactNode;
}

/**
 * Generates a static burnt parchment texture (same as about page) and applies it
 * as the card background. No wavy animation, no WebGL runtime — just a fixed
 * baked canvas rendered once per card size.
 */
export const BurntCardBackground: React.FC<BurntCardBackgroundProps> = ({
  children,
}) => {
  const [bgUrl, setBgUrl] = useState<string>('');
  useEffect(() => {
    // Generate at a reasonable card size with 2x for crispness on retina
    const baseW = 400;
    const baseH = 700;
    const scale = 2;
    const texW = baseW * scale;
    const texH = baseH * scale;

    const safeBounds: TextBounds = {
      left: baseW * 0.05,
      top: baseH * 0.05,
      right: baseW * 0.95,
      bottom: baseH * 0.95,
    };

    const canvas = createBurntParchmentCanvas(
      texW,
      texH,
      scale,
      safeBounds,
      20,
      'event-card',
      2027,
    );

    setBgUrl(canvas.toDataURL('image/png'));
  }, []);

  if (!bgUrl) {
    return <>{children}</>;
  }

  return (
    <div
      className="relative w-full h-full"
      style={{
        backgroundImage: `url(${bgUrl})`,
        backgroundSize: 'contain',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >``
      {children}
    </div>
  );
};

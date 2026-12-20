import React from 'react';
import { FireCollisionEffect } from './FireCollisionEffect';

export function HeroWithFireBackground() {
  return (
    <section
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#050201',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Decorative full-bleed GPU fire background */}
      <FireCollisionEffect
        intensity={1.1}
        brightness={1.05}
        particleDensity={1.0}
        speed={1.0}
        glowIntensity={1.0}
        quality="auto"
        enabled={true}
        transparent={true}
      />

      {/* Foreground interactive content sits cleanly above */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          textAlign: 'center',
          color: '#fff6e8',
          padding: '2rem',
          maxWidth: '42rem',
        }}
      >
        <h1 style={{ fontSize: 'clamp(2.25rem, 6vw, 4.5rem)', margin: 0, fontWeight: 700 }}>
          Built for Ignition
        </h1>
        <p style={{ marginTop: '1rem', fontSize: '1.125rem', opacity: 0.86 }}>
          Real-time WebGL opposing fire streams running smoothly behind live content.
        </p>
        <button
          type="button"
          onClick={() => alert('Foreground interactions work with zero interference.')}
          style={{
            marginTop: '1.5rem',
            padding: '0.85rem 1.75rem',
            borderRadius: '9999px',
            border: '1px solid rgba(255, 185, 92, 0.55)',
            background: 'rgba(20, 8, 2, 0.72)',
            color: '#fff5e0',
            cursor: 'pointer',
          }}
        >
          Get Started
        </button>
      </div>
    </section>
  );
}

# FireCollisionEffect (React + WebGL/GLSL)

Zero-dependency, GPU-accelerated React component rendering two opposing, organically colliding fire streams with thousands of velocity-aligned glowing embers.

## Files

- `FireCollisionEffect.tsx` — Reusable React component with `ResizeObserver`, `IntersectionObserver`, tab visibility pausing, `prefers-reduced-motion` support, and Strict Mode–safe cleanup.
- `engine.ts` — Pure WebGL 1.0 rendering engine with adaptive DPR/resolution scaling, WebGL context loss/restore handling, and a fixed-size GPU ember pool (zero per-frame JS allocations).
- `shaders.ts` — GLSL vertex/fragment shaders for domain-warped ridged FBM combustion, asymmetric Kelvin-Helmholtz collision eddies, blackbody color ramp, and GPU-simulated ember streaks.
- `FireCollisionEffect.css` — Full-bleed `pointer-events: none` layout styles.
- `ExampleUsage.tsx` — Hero section background integration example.

## Installation

No extra npm packages are required. Drop the files into your React project (Vite, Next.js, CRA, etc.) and import:

```tsx
import { FireCollisionEffect } from './FireCollisionEffect';
```

> Note: In Next.js App Router, add `'use client';` at the top of `FireCollisionEffect.tsx`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `intensity` | `number` | `1.0` | Collision vortex energy & turbulence strength |
| `brightness` | `number` | `1.0` | Flame & ember brightness multiplier |
| `particleDensity` | `number` | `1.0` | Multiplier on active GPU ember pool |
| `speed` | `number` | `1.0` | Continuous animation speed multiplier |
| `glowIntensity` | `number` | `1.0` | Subtle volumetric halo/bloom intensity |
| `quality` | `'auto' \| 'low' \| 'medium' \| 'high'` | `'auto'` | Adaptive tier controlling shader octaves, DPR cap, and ember count |
| `enabled` | `boolean` | `true` | Enable or pause the animation loop |
| `transparent` | `boolean` | `true` | Premultiplied alpha background transparency |

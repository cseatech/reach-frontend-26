# Ember intro loader

The home route mounts the page and `<Loader onComplete={...} />` together. The page stays inert until the overlay finishes. Other routes do not show the intro.

For another entry point, render the page beneath the loader and remove the loader in `onComplete`.

```tsx
const [loading, setLoading] = useState(true);

return (
  <>
    <div inert={loading}><Home /></div>
    {loading && <Loader onComplete={() => setLoading(false)} />}
  </>
);
```

Import `Loader` from `src/userSide/components/loader/Loader`. Edit `loaderConfig` in that file to adjust the timing, palette, sizing and effects.

The overlay uses one requestAnimationFrame clock for its phases. The supplied React Bits components retain their internal WebGL clocks and shaders. Orb and LightTunnel use their existing `intro={false}` controls to appear immediately. LineSpiral uses its existing `paused` control to prevent rotation and looping. Since it has no outward-only spring setting, the overlay expands and fades its canvas once during the burst. A spring inside the shader would require an upstream component change. The supplied visual prop values are preserved.

The reduced-motion path uses a 250 ms fade without mounting the WebGL effects. Browser animation frames can be delayed in background tabs or under load, so completion occurs on the first frame at or after the configured duration.

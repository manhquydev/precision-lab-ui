# Tactical 3D, Canvas 2D & Parallax Depth

Zero-WebGL 3D perspective projection, GPU CSS 3D card tilt, and 2.5D multi-layer parallax without Three.js bundle bloat.

---

## 1. Zero-WebGL 3D Fibonacci Lattice (`tactical-3d-canvas.tsx`)

When a hero or telemetry surface needs spatial depth without shipping a 500KB+ WebGL runtime:

- **Typed-Array Geometry:** Pre-allocate `Float32Array` buffers (`nodeX`, `nodeY`, `nodeZ`, `projX`, `projY`, `projZ`, `packetT`, `packetSpeed`) and `Uint16Array` edge indices (`edgeA`, `edgeB`, `packetEdge`) once on mount. Zero per-frame object allocations.
- **Dual Orbital Rings, 7 Packets & Sonar Waves:** Project dual tilted 3D orbital equatorial rings, 7 live glowing data packets travelling along edges, top-3 fine-pointer node tethers, and expanding double-ring sonar waves on click/tap or telemetry pulse.
- **Insertion-Sorted Depth:** Sort the 26-node `depthOrder` `Uint8Array` in-place each frame so back nodes render before front nodes cleanly.
- **Brand Color Sync:** Read `--brand-primary` and `--brand-secondary` from `getComputedStyle(document.documentElement)` and re-sync via `MutationObserver` watching `class`, `data-preset`, and `data-theme`.
- **Telemetry Pulse Bus:** Dispatch `emitTelemetryPulse({ source, tone, intensity })` (`pl:telemetry-pulse` custom event) from interactive controls to temporarily accelerate lattice rotation and emit ring pulses.

---

## 2. Reusable `useCanvasLoop` Contract

Every Canvas 2D animation MUST use `useCanvasLoop` (or equivalent lifecycle guards):

1. **Offscreen Pause:** `IntersectionObserver` (`threshold: 0.05`) stops `requestAnimationFrame` when scrolled out of view.
2. **Tab Pause:** `document.visibilitychange` stops the loop when `document.hidden` is true.
3. **Reduced Motion Static Frame:** Under `(prefers-reduced-motion: reduce)`, render exactly one crisp static frame and never schedule `rAF`.
4. **Bounded 30fps Mobile Canvas & Backing Cap:** On `(pointer: coarse)` (mobile/touch), cap DPR at `1.25`, run a smooth throttled 30fps loop with strict `<= 640x400` (`< 1 MB` VRAM) backing cap (desktop `<= 1280x720`), and zero `canvas.width/height` on unmount to prevent iOS WebKit GPU/VRAM crashes.
5. **Delta Clamping:** Clamp `dt` to `[0, 0.05]` seconds so tab-switch resume never causes a giant physics jump.

---

## 3. GPU CSS 3D Tilt & Specular Glare (`motion-primitives.tsx`)

- **Container:** `.tilt-3d-root` applies `perspective(1000px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))` with `transform-style: preserve-3d`.
- **Depth Layers:** `.tilt-3d-layer-sm` (`translateZ(12px)`) and `.tilt-3d-layer-md` (`translateZ(22px)`) lift badges, headings, and metrics off the card plane.
- **Specular Glare:** `.tilt-3d-glare` tracks `--glare-x`, `--glare-y`, and `--glare-opacity` using `rgb(var(--spot-rgb) / 0.11)`.
- **Touch & Reduced-Motion Fallback:** Under `(prefers-reduced-motion: reduce), (hover: none)`, force `transform: none`, `transform-style: flat`, and `display: none` on `.tilt-3d-glare`.
- **Composition Rule:** Always use individual `translate: 0 -2px` for hover lift so it composes with `.tilt-3d-root`'s `transform`.

---

## 4. 2.5D Multi-Layer Parallax (`parallax-depth-stage.tsx`)

- **3 Compositor Layers:** `scene` (background), `mid` (midground), and `near` (foreground) driven by scroll progress (`translate3d` + `scale`) plus subtle `(hover: hover)` pointer shift.
- **Deterministic QA Overrides:** Support `?p=<0..1>` and `?reducedMotion=1` query parameters so Playwright or visual reviewers can inspect any scroll progress state deterministically.
- **Graceful Asset Fallback:** Track `onError` per layer and fall back to `.bg-precision-grid` if an image fails to load.

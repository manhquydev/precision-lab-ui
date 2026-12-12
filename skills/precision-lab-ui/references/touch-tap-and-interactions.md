# Touch, Tap & Natural Interactions

Physical, keyboard-complete, and touch-safe interaction patterns grounded in WCAG 2.2 AA and modern web ergonomics.

---

## 1. Pointer, Hover, Press & Focus Differentiation

Every interactive control must visually distinguish all four states and their combinations:

- **Hover (`(hover: hover)` only):** Subtle border tint or `translate: 0 -2px` lift. Never hide essential actions behind hover-only reveals; on `@media (hover: none)`, keep card actions visible by default and also reveal on `:focus-within`.
- **Press (`:active`):** Crisp tactile scale (`scale: 0.97` or `translateY(1px)`).
- **Focus (`:focus-visible`):** High-contrast `2px solid var(--focus-ring-color)` with `outline-offset: 2px`. Never strip `outline` without an equally visible 3:1+ contrast replacement.
- **Tap Delay:** Apply `touch-action: manipulation` globally to `:where(a, button, [role='tab'], [role='button'], input, select, textarea)` to eliminate the 300ms double-tap zoom delay.

---

## 2. Touch Targets & Input Ergonomics

- **44x44px Coarse-Pointer Floor:** Inside `@media (pointer: coarse)`, enforce `min-block-size: var(--target-size)` and `min-inline-size: var(--target-size)` (`44px`) on buttons, tabs, `[role='button']`, `nav a`, and `footer a`.
- **iOS Auto-Zoom Prevention:** All `<input>`, `<textarea>`, and `<select>` controls MUST use `text-base md:text-sm` (`>= 16px` on mobile).
- **Horizontal Scrollers:** Use native `overflow-x: auto; scroll-snap-type: x mandatory;` with `scroll-snap-align: start` on children. If items have no focusable descendants, add `role="region" aria-label="..." tabindex="0"` to the scroller.

---

## 3. IME-Safe Enter-to-Submit

Custom `keydown` handlers listening for `Enter` (chat composers, quick filters, inline rename, command palettes) break CJK and Vietnamese IME composition unless guarded:

```ts
const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (e.key !== 'Enter') return;
  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
  e.preventDefault();
  onSubmit();
};
```

- Always pair with an explicit `<button type="submit">` and `<label>` association.
- Never omit `e.keyCode === 229`: Safari can dispatch `compositionend` before the confirming `Enter` `keydown`, resetting `isComposing` to `false` prematurely.

---

## 4. Motion & Reduced-Motion Discipline

- **Opt In or Dampen Per-Component:** Never use a blanket `*, *::before, *::after { animation-duration: 0.01ms !important; }` reset—it can make state transitions jarring and break `animationend`/`transitionend` expectations.
- **Compositor-Only Properties:** Animate `transform` (or `translate`/`scale`), `opacity`, and `clip-path` only.
- **3-Flash Safety:** Never flash content more than 3 times in any 1-second period (WCAG 2.3.1), regardless of motion preference.

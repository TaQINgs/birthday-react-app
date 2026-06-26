# Technical Documentation
## Birthday Gift Website — Developer Guide

**Version:** 2.0  
**Last Updated:** June 2026  

---

## 1. Component Documentation

### 1.1 App (`src/App.jsx`)

| Property | Detail |
|---|---|
| **Purpose** | Root application component. Manages opening flow, page routing, page transitions, global audio control, background asset preloading, and floating hearts visibility. |
| **Props** | None (root component) |
| **State** | `page` (string): Current page identifier. `exiting` (boolean): Page exit animation flag. |
| **Hooks Used** | `useState`, `useEffect`, `useCallback`, `useMusicPlayer` |
| **Side Effects** | Pauses audio when `page === 'letter'`. Triggers `preloadSecondaryAssets()` after welcome tap. |
| **Dependencies** | All page components, `LoadingScreen`, `WelcomeScreen`, `HeartCanvas`, `useMusicPlayer`, `audioManager`, `canvas-confetti` |

**Page Flow Constants:**
```js
const PAGES = ['loading', 'welcome', 'lock', 'fireworks', 'cake', 'envelope', 'letter']
```

**Architecture Note — Early Return Rendering:**
```jsx
// Opening screens use early return to avoid mounting heavy components
if (page === 'loading') return <LoadingScreen onComplete={handleLoadingComplete} />
if (page === 'welcome') return <WelcomeScreen onStart={handleWelcomeStart} />
// Main experience renders below (HeartCanvas, MusicButton, etc.)
```

**Key Callbacks:**
- `handleLoadingComplete()` — Direct state swap to `'welcome'` (LoadingScreen handles its own fade-out)
- `handleWelcomeStart()` — Calls `audioManager.tryPlay()` (user gesture) + `goTo('lock')` + starts `preloadSecondaryAssets()`
- `goTo(nextPage, delay)` — Triggers exit animation, then swaps page after delay
- `handleUnlock()` — Triggers audio + transitions to fireworks
- `handleCakeClick()` — Fires confetti (3 stages) + transitions to envelope
- `handleEnvelopeOpen()` — Transitions to letter
- `toggle` — Toggles music play/pause (from `useMusicPlayer`)

**Background Preloading (`preloadSecondaryAssets`):**
- Triggered after welcome tap, runs during lock screen
- Uses `requestIdleCallback` (fallback: `setTimeout(0)`)
- Loads images in batches of 4 to avoid blocking main thread
- Targets: fireworks photos, cake assets, scratch gallery images

---

### 1.2 LoadingScreen (`src/components/LoadingScreen.jsx`)

| Property | Detail |
|---|---|
| **Purpose** | Cinematic loading screen with gold "Z" monogram, progress bar, and critical asset preloading |
| **Props** | `onComplete: () => void` — Called after loading finishes + fade-out animation |
| **State** | `progress` (number): 0-100 visual progress. `fadeOut` (boolean): Fade-out trigger. |
| **Hooks Used** | `useState`, `useEffect`, `useRef` |
| **Side Effects** | Preloads critical images via `new Image()`. Sets min timer (1500ms). Runs progress interval. |
| **Dependencies** | None (self-contained) |

**Smart Loading Logic:**
- Finishes only when BOTH conditions met: assets preloaded AND min 1500ms elapsed
- Fast assets (400ms) → wait until 1500ms
- Slow assets (2200ms) → finish immediately at 2200ms
- Progress bar: cubic ease-out (0→90% over duration, jumps to 100% on completion)

**Cleanup:** Clears all timers (`clearTimeout`, `clearInterval`) on unmount.

---

### 1.3 WelcomeScreen (`src/components/WelcomeScreen.jsx`)

| Property | Detail |
|---|---|
| **Purpose** | Luxury invitation screen. The user’s tap is the definitive first gesture for mobile audio. |
| **Props** | `onStart: () => void` — Called on user tap (triggers music + navigation) |
| **State** | None (uses ref for double-tap prevention) |
| **Hooks Used** | `useRef` |
| **Side Effects** | None (React onClick/onTouchEnd/onKeyDown handlers) |
| **Dependencies** | None (self-contained) |

**Interaction Handling:**
- Full-screen click/touch target
- `onTouchEnd` with `preventDefault()` to avoid ghost clicks on mobile
- Keyboard accessible: Enter/Space keys trigger `onStart`
- Double-tap prevention via `hasStartedRef`

---

### 1.4 LockScreen (`src/components/LockScreen.jsx`)

| Property | Detail |
|---|---|
| **Purpose** | Passcode entry screen with numpad UI, error/success animations |
| **Props** | `onUnlock: () => void` — Called after correct passcode + 1.8s delay |
| **State** | `input` (string): Current digit input. `status` ('idle'\|'error'\|'success'): Validation state. `statusMsg` (string): Display message. |
| **Hooks Used** | `useState`, `useCallback` |
| **Side Effects** | None |
| **Dependencies** | `CONFIG` (for passcode) |

**Key Logic:**
- Keypad layout: 3×4 grid with digits 0-9, Clear (C), Backspace (⌫)
- Auto-validates at 4 digits
- Error state auto-clears after 1.2s
- Keys disabled during success state

---

### 1.5 FireworksPage (`src/components/FireworksPage.jsx`)

| Property | Detail |
|---|---|
| **Purpose** | Animated fireworks display followed by a photo heart mosaic |
| **Props** | `onComplete: () => void` — Called when animation finishes |
| **State** | `showHeart` (boolean): Heart mosaic visible. `animDone` (boolean): Full animation complete. |
| **Hooks Used** | `useEffect`, `useRef`, `useState`, `useMemo` |
| **Side Effects** | Canvas animation loop via `requestAnimationFrame`. Window resize listener. Timeout chains for animation sequencing. |
| **Dependencies** | `CONFIG` (for `FIREWORKS_PHOTOS`) |

**Animation Sequence:**
1. Launch fireworks with staggered delays (10 frames apart)
2. Each firework: rocket trail → explosion into particles
3. After all exploded → 800ms delay → show heart mosaic
4. Heart visible for 3.5s → `animDone` = true → 1.5s → `onComplete()`

**Heart Shape Math:**
```js
x = 16 * sin³(t)
y = -(13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t))
```

---

### 1.6 CakePage (`src/components/CakePage.jsx`)

| Property | Detail |
|---|---|
| **Purpose** | Birthday cake display with animated candles and blow-out interaction |
| **Props** | `onCakeClick: () => void` — Called after candles blown out + 1.2s delay |
| **State** | `candlesOut` (boolean): Whether candles have been blown |
| **Hooks Used** | `useState` (via `memo` HOC) |
| **Side Effects** | None |
| **Dependencies** | None (self-contained) |
| **Memoization** | Both `CakePage` and child `Candle` component are wrapped in `React.memo` |

**Curve Layout:**
Letters are positioned on a parabolic curve using:
```js
getCurveStyle(index, total, baseTranslateY, maxOffset, maxRotate)
// x = normalized position (-1 to 1)
// y = x² (parabola) → translateY
// rotate = -maxRotate * x
```

---

### 1.7 EnvelopePage (`src/components/EnvelopePage.jsx`)

| Property | Detail |
|---|---|
| **Purpose** | SVG envelope with wax seal, decorations, and wiggle animation |
| **Props** | `onOpen: () => void` — Called on click |
| **State** | None |
| **Hooks Used** | None |
| **Side Effects** | None |
| **Dependencies** | None (pure presentational) |

**SVG Structure:**
- Gradient-filled envelope body (300×160)
- Triangular top flap with lighter gradient
- Side fold triangles for 3D depth
- Wax seal circle with heart emblem
- Decorative stars (✦ ✧) and hearts (♥)
- Ribbon/bow decoration at top

---

### 1.8 LetterPage (`src/components/LetterPage.jsx`)

| Property | Detail |
|---|---|
| **Purpose** | Multi-section page: love letter with typing effect, YouTube embed, photo scratch cards |
| **Props** | None |
| **State** | `displayedText` (string): Currently revealed letter text. `showSig` (boolean): Signature visible. `activePhotoIndex` (number\|null): Open scratch card. `revealedIndices` (Set): Fully scratched cards. `unlockingIndex` (number\|null): Card playing unlock animation. |
| **Hooks Used** | `useState`, `useEffect`, `useRef`, `useCallback`, `useMemo`, `memo` |
| **Side Effects** | `setInterval` for typing effect. Scroll to top on mount. |
| **Dependencies** | `CONFIG`, `createPortal` (for scratch modal) |

**Child Components (internal):**
- `TypingLetter` — Memoized letter paper with typing text
- `YouTubeSection` — Memoized iframe embed
- `PhotoCard` — Memoized polaroid-style card
- `ScratchModal` — Full-screen scratch overlay (portaled to `document.body`)

---

### 1.9 ScratchModal (inside `LetterPage.jsx`)

| Property | Detail |
|---|---|
| **Purpose** | Full-screen modal with scratch-to-reveal canvas mechanic |
| **Props** | `photo: {src, caption}`, `onClose: () => void`, `onRevealed: () => void` |
| **State** | `isFullyRevealed` (boolean): ≥65% scratched |
| **Hooks Used** | `useState`, `useEffect`, `useRef` |
| **Side Effects** | ESC key listener. Canvas initialization. Scroll lock on `.letter-page`. |
| **Dependencies** | `createPortal` |

**Canvas Mechanic:**
- Silver gradient overlay with noise speckles and "Gosok di sini!" text
- Touch/mouse events tracked via `getCoordinates()` normalization
- Drawing uses `destination-out` composite operation (erases overlay)
- Progress check: samples every 32nd pixel alpha channel, 65% threshold
- Throttled to 100ms between progress checks

---

### 1.10 HeartCanvas (`src/components/HeartCanvas.jsx`)

| Property | Detail |
|---|---|
| **Purpose** | Background particle system with floating heart shapes |
| **Props** | `visible: boolean` — Controls rendering (canvas clears when false) |
| **State** | None (uses refs for animation state) |
| **Hooks Used** | `useEffect`, `useRef` |
| **Side Effects** | `requestAnimationFrame` loop. Window resize listener. |
| **Dependencies** | None |

**Particle Properties:**
```js
{
  size: 5-19px,
  speed: 0.5-2.0 px/frame (upward),
  opacity: 0.2-0.7,
  sway: sine wave amplitude 15-55px at 0.005-0.025 rad/frame,
  rotation: random with slow spin,
  hue: 345° or 355° (pink/red),
  saturation: 70-100%
}
```

---

### 1.11 audioManager (`src/audioManager.js`)

| Property | Detail |
|---|---|
| **Purpose** | Singleton module managing a single global Audio instance with mobile autoplay support |
| **Type** | ES Module (not a React component) |
| **Instance** | One `Audio('/music.mp3')` created at import time |
| **State** | `pendingPlay` (boolean), `interactionListenersAttached` (boolean), `listeners` (Set) |

**Public API:**

| Method | Description |
|---|---|
| `tryPlay()` | Attempt playback; queue for next gesture if blocked |
| `pause()` | Pause and clear pending flag |
| `toggle()` | Toggle between play/pause |
| `getIsPlaying()` | Returns `!audio.paused` |
| `getSnapshot()` | Same as `getIsPlaying()` (for `useSyncExternalStore`) |
| `subscribe(fn)` | Register state change listener; returns unsubscribe function |
| `destroy()` | Full cleanup (for app teardown) |

---

### 1.12 useMusicPlayer (`src/hooks/useMusicPlayer.js`)

| Property | Detail |
|---|---|
| **Purpose** | React hook bridge to audioManager singleton |
| **Returns** | `{ isPlaying: boolean, toggle: Function, pause: Function, tryPlay: Function }` |
| **Hooks Used** | `useSyncExternalStore` |
| **Dependencies** | `audioManager` |

---

## 2. Code Standards

### 2.1 Naming Conventions

| Element | Convention | Example |
|---|---|---|
| Components | PascalCase | `LockScreen`, `CakePage` |
| Hooks | camelCase with `use` prefix | `useMusicPlayer` |
| Modules | camelCase | `audioManager` |
| CSS classes | kebab-case with BEM modifiers | `photo-card--unlocked`, `music-btn--playing` |
| Constants | UPPER_SNAKE_CASE | `PAGES`, `FLAT_KEYS`, `CANDLE_COLORS` |
| State variables | camelCase | `isPlaying`, `candlesOut` |
| Event handlers | `handle` prefix | `handleKey`, `handleUnlock` |
| Callback props | `on` prefix | `onUnlock`, `onComplete`, `onOpen` |
| Config keys | UPPER_SNAKE_CASE | `PASSCODE`, `TO_NAME` |

### 2.2 Component Patterns

#### File Organization
```jsx
// 1. Imports
import { useState, useCallback } from 'react'

// 2. Constants (module-level)
const KEYS = [['1','2','3'], ...]

// 3. Helper functions (pure, no React)
function getHeartPoints(n) { ... }

// 4. Sub-components (memo-wrapped if needed)
const Candle = memo(function Candle({ color, isOut }) { ... })

// 5. Main component (default export)
export default function CakePage({ onCakeClick }) { ... }
```

#### Memoization Rules
- Wrap with `React.memo` when:
  - Parent re-renders frequently but props rarely change
  - Component contains expensive render logic
  - Component is a leaf with no children
- Use `useCallback` for event handlers passed as props
- Use `useMemo` for expensive computations

#### State Patterns
- Local state for UI-only concerns (input values, animation flags)
- External store (audioManager) for cross-component shared state
- `useRef` for mutable values that don't trigger re-renders (animation IDs, DOM refs)

### 2.3 Hook Usage Rules

| Rule | Reason |
|---|---|
| Always use `useCallback` for handlers passed to memoized children | Prevents unnecessary re-renders |
| Use `useRef` for animation frame IDs and timeouts | Prevents stale closure issues |
| Return cleanup functions from `useEffect` | Prevents memory leaks |
| Use `useSyncExternalStore` for external state | Concurrent-mode safe |
| Avoid `useState` for values that don't affect rendering | Use `useRef` instead |

### 2.4 Folder Structure Conventions

```
src/
├── components/       # React components (one per file)
│   └── [Name].jsx    # PascalCase filename
├── hooks/            # Custom React hooks
│   └── use[Name].js  # camelCase with use prefix
├── audioManager.js   # Singleton modules (no React dependency)
├── config.js         # Centralized configuration
├── App.jsx           # Root component
├── main.jsx          # React DOM entry point
├── index.css         # All styles (single file for small projects)
└── assets/           # Static assets imported via bundler
```

### 2.5 CSS Conventions

- **Single file**: All styles in `index.css` (project is small enough)
- **Sections**: Separated by `/* ============ SECTION ============ */` comments
- **Custom properties**: Defined in `:root` for design tokens
- **Responsive**: Mobile-first with `@media (max-width: ...)` overrides
- **Animations**: Named descriptively (`pageEnter`, `heartPulse`, `flicker`)
- **BEM-like**: Base class + modifier (`photo-card`, `photo-card--unlocked`)
- **Performance**: Mobile media query disables expensive effects

---

## 3. Future Development Guide

### 3.1 Adding New Pages

1. **Create component** in `src/components/NewPage.jsx`:
```jsx
export default function NewPage({ onComplete }) {
  return (
    <div className="new-page">
      {/* Page content */}
      <button onClick={onComplete}>Continue</button>
    </div>
  )
}
```

2. **Add to page flow** in `src/App.jsx`:
```jsx
// Add to PAGES array
const PAGES = ['lock', 'fireworks', 'cake', 'envelope', 'newpage', 'letter']

// Import component
import NewPage from './components/NewPage'

// Add transition handler
const handleNewPageDone = useCallback(() => {
  goTo('letter', 600)
}, [goTo])

// Render in page container
{page === 'newpage' && (
  <NewPage onComplete={handleNewPageDone} />
)}
```

3. **Add styles** in `src/index.css`:
```css
/* ============================================
   NEW PAGE
   ============================================ */
.new-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100dvh;
  animation: pageEnter 0.8s ease forwards;
}
```

4. **Update previous page's transition** to point to the new page.

---

### 3.2 Adding New Animations

#### CSS Animation
```css
@keyframes myAnimation {
  from { transform: translateY(0); opacity: 1; }
  to { transform: translateY(-20px); opacity: 0; }
}

.my-element {
  animation: myAnimation 1s ease-in-out infinite;
}
```

#### Canvas Animation
```jsx
useEffect(() => {
  const canvas = canvasRef.current
  const ctx = canvas.getContext('2d')
  let animId

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    // Draw frame...
    animId = requestAnimationFrame(animate)
  }

  animate()
  return () => cancelAnimationFrame(animId) // ALWAYS clean up
}, [])
```

**Performance Rules:**
- Use `transform` and `opacity` for CSS animations (GPU-composited)
- Reduce particle count on mobile (`window.innerWidth < 768`)
- Skip frames when `document.hidden` (tab in background)
- Use swap-and-pop for array removal in particle systems

---

### 3.3 Adding New Audio Tracks

1. **Place file** in `public/` directory (e.g., `public/music2.mp3`)

2. **Update audioManager** (if switching tracks dynamically):
```js
// Add to audioManager.js
function setTrack(url) {
  const wasPlaying = !audio.paused
  audio.pause()
  audio.src = url
  audio.load()
  if (wasPlaying) tryPlay()
}
```

3. **Or update config** for a static change:
```js
// In config.js
export const CONFIG = {
  MUSIC_URL: '/music2.mp3',
  // ...
}
```

Then update `audioManager.js` to use `CONFIG.MUSIC_URL`.

---

### 3.4 Adding New Photo Cards

1. **Add photos** to `public/` directory

2. **Update config** in `src/config.js`:
```js
PHOTOS: [
  { src: '/letter1.png', caption: 'Moment Hangat Kita 💕' },
  { src: '/letter2.jpeg', caption: 'Bersama Selalu 🌹' },
  { src: '/newphoto.jpeg', caption: 'New Memory 🌟' }, // ← Add here
],
```

3. **No component changes needed** — the photo cards are rendered from the `CONFIG.PHOTOS` array automatically.

For **fireworks heart mosaic** photos, add to `FIREWORKS_PHOTOS`:
```js
FIREWORKS_PHOTOS: [
  '/1.jpeg',
  '/newphoto.jpeg', // ← Add here
  // ...
],
```

> **Note:** More photos in the heart mosaic = smaller circles. Current sizes:
> - \> 40 photos: 24px circles
> - \> 25 photos: 30px circles
> - ≤ 25 photos: 40px circles

---

### 3.5 Adding Themes

The design system uses CSS custom properties in `:root`. To add themes:

1. **Define theme variables** in `index.css`:
```css
/* Blue Theme */
[data-theme="blue"] {
  --rose-deep: #1a5276;
  --rose-mid: #2980b9;
  --rose-light: #5dade2;
  --rose-pale: #aed6f1;
  --rose-blush: #eaf2f8;
  --gold: #f39c12;
  --dark: #0a1628;
  --text-dark: #1a3c5e;
}
```

2. **Apply theme** in JavaScript:
```jsx
document.documentElement.setAttribute('data-theme', 'blue')
```

3. **Add theme selector** (optional):
```jsx
const [theme, setTheme] = useState('default')

useEffect(() => {
  if (theme !== 'default') {
    document.documentElement.setAttribute('data-theme', theme)
  } else {
    document.documentElement.removeAttribute('data-theme')
  }
}, [theme])
```

**Color Variables to Override:**

| Variable | Purpose | Current Value |
|---|---|---|
| `--rose-deep` | Primary dark accent | `#c9184a` |
| `--rose-mid` | Primary accent | `#ff4d6d` |
| `--rose-light` | Light accent | `#ff8fa3` |
| `--rose-pale` | Very light accent | `#ffb3c1` |
| `--rose-blush` | Near-white accent | `#fff0f3` |
| `--gold` | Highlight/success | `#ffb703` |
| `--dark` | Background dark | `#2d0a1e` |
| `--text-dark` | Dark text | `#3d1024` |

---

## 4. Mobile Autoplay — Technical Deep Dive

### 4.1 Browser Autoplay Policies

**Chrome (Android/Desktop):**
- Autoplay with sound is blocked unless:
  - User has interacted with the domain (Media Engagement Index)
  - Site is whitelisted or added to home screen
  - Top frame has received a user gesture
- `audio.play()` returns a rejected Promise when blocked

**Safari (iOS):**
- All audio requires a user gesture to begin
- The gesture must be a direct call chain (not setTimeout from gesture)
- `touchstart` and `click` both qualify as gestures

### 4.2 Solution Architecture

```
Page Load
    │
    ▼
audioManager module loads → creates Audio('/music.mp3') with preload='metadata'
    │                        (no audio.play() attempt — no user gesture yet)
    │
    ▼
Loading Screen shows → preloads critical assets (images only)
    │                   Audio metadata loads in background
    │
    ▼ (auto after ~1.5s)
Welcome Screen shows → "TAP ANYWHERE TO BEGIN"
    │
    │
    ▼ User taps welcome screen
handleWelcomeStart()
    │
    ├── audioManager.tryPlay()  ← Valid user gesture context! ✅
    │       │
    │       ▼
    │   audio.play()
    │       │
    │   ┌───┴───────────┐
    │   │               │
    │   Succeeds     Rejected (rare edge case)
    │   │               │
    │   Music plays  pendingPlay = true
    │                attachListeners()
    │                    │
    │               Next user gesture → play → clear
    │
    ├── goTo('lock') → Lock Screen with music playing
    │
    └── preloadSecondaryAssets() → batched background preload
```

### 4.3 Why This Works on Mobile

1. The Welcome Screen is a full-screen tap target — the user MUST tap to proceed
2. `handleWelcomeStart()` calls `audioManager.tryPlay()` inside the tap event handler
3. This is a direct call chain from user gesture → `audio.play()` — satisfies all browser policies
4. No workaround needed for iOS Safari or Android Chrome
5. Fallback listeners still exist in audioManager for edge cases, but are almost never triggered

### 4.4 Edge Cases Handled

| Edge Case | Solution |
|---|---|
| Double-mount in StrictMode | Audio instance is module-level, not component-level |
| Multiple `tryPlay()` calls | `pendingPlay` flag prevents duplicate listener attachment |
| User pauses then navigates | `pause()` clears `pendingPlay`; won't auto-resume |
| Tab hidden during animation | Canvas checks `document.hidden` and skips frames |
| Audio already playing on tryPlay | `audio.play()` on already-playing audio is a no-op |
| React concurrent mode | `useSyncExternalStore` provides tear-free reads |
| Welcome screen double-tap | `hasStartedRef` in WelcomeScreen prevents duplicate triggers |
| Heavy components during loading | Early-return rendering prevents HeartCanvas/MusicButton mount |

---

## 5. Troubleshooting Guide

### Audio doesn't play on mobile
1. Check browser console for autoplay rejection messages
2. Verify `music.mp3` exists in `public/` directory
3. Ensure the Welcome Screen tap reaches `audioManager.tryPlay()` (check `hasStartedRef`)
4. Test with a physical user tap (DevTools simulated clicks don't always count as user gestures)
5. Verify `audio.preload` is set to `'metadata'` (not `'none'`)

### Loading screen stuck
1. Check that `flower_bouquet.png` exists in `public/` (preload failure still resolves via `onerror`)
2. Verify the minimum timer (1500ms) fires — check `timerRef` and `completedRef`
3. If assets load instantly, loading should still show for 1500ms minimum

### Welcome screen doesn't respond to tap
1. Check `hasStartedRef` — if `true`, the tap was already processed
2. Verify the `onClick` and `onTouchEnd` handlers are attached
3. On iOS: `onTouchEnd` with `preventDefault()` prevents ghost clicks

### Fireworks lag on mobile
1. Check particle count — should be ~30 on mobile (10 fireworks × ~3 particles each after explosion)
2. Reduce `maxParticles` in HeartCanvas if hearts are visible during fireworks
3. Verify `backdrop-filter: none` is applied on mobile via media query

### Scratch modal doesn't work on touch
1. Ensure `touch-action: none` is set on `.scratch-canvas`
2. Verify `e.preventDefault()` is called in `handleMove` for cancelable events
3. Check that scroll lock (`.scroll-locked`) is being applied to `.letter-page`

### Audio restarts on page change
1. This should never happen with the singleton pattern
2. If it does, check that no component is creating `new Audio()` directly
3. Verify only one `audioManager.js` module is being imported (no duplicate bundles)


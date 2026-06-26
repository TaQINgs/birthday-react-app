# Product Requirement Document (PRD)
## Birthday Gift Website — "Happy Birthday Beby"

**Version:** 2.0  
**Last Updated:** June 2026  
**Status:** Production  

---

## 1. Project Overview

### 1.1 Project Purpose

An interactive, mobile-first birthday gift website that guides the recipient through a multi-page emotional experience. The website serves as a personal digital birthday card, combining animations, music, photos, a love letter, and interactive elements to create a memorable gift.

### 1.2 User Experience Goals

| Goal | Description |
|---|---|
| **Elegance** | The cinematic opening sequence sets a premium, luxurious tone |
| **Surprise** | The lock screen creates anticipation before revealing the content |
| **Delight** | Fireworks, confetti, and animations create "wow" moments |
| **Intimacy** | The love letter and personal photos create an emotional connection |
| **Interactivity** | Scratch-to-reveal cards add a tactile, playful element |
| **Immersion** | Background music and floating hearts create a dreamy atmosphere |

### 1.3 Emotional Goals

- **Intrigue**: Loading screen with gold monogram creates a sense of exclusivity
- **Anticipation**: Welcome invitation + lock screen create a "wrapped gift" feeling
- **Joy**: Fireworks display and birthday cake with candles evoke celebration
- **Warmth**: Envelope opening transitions into a heartfelt love letter
- **Nostalgia**: Personal photos arranged in a heart shape and scratch cards
- **Love**: The entire experience communicates care and effort

### 1.4 Target User

- A single recipient (the birthday person)
- Accessed via a shared link (mobile or desktop)
- Primary device: Mobile phone (Android/iOS)

---

## 2. User Flow

```
┌──────────────────┐
│  Loading Screen   │  ← Gold "Z" monogram + progress bar
│  Preload assets   │     Smart: min 1500ms + assets ready
└────────┬─────────┘
         │ Auto-advance (fade out → fade in)
         ▼
┌──────────────────┐
│  Welcome Screen   │  ← Luxury invitation: "A Little Surprise"
│  Tap to Begin     │     "YOU ARE CORDIALLY INVITED"
└────────┬─────────┘
         │ User tap → 🎵 music starts
         ▼
┌──────────────────┐
│    Lock Screen    │  ← Passcode input (hint: birthday date)
│   Enter: 1606    │     Music playing, hearts floating
└────────┬─────────┘
         │ ✅ Correct passcode
         ▼
┌──────────────────┐
│  Fireworks Page   │  ← Animated fireworks → photos in heart shape
│  "For: My Love"  │     with "For/From" text
└────────┬─────────┘
         │ Auto-advance after animation
         ▼
┌──────────────────┐
│    Cake Page      │  ← Birthday cake with lit candles
│  HAPPY BIRTHDAY  │     Tap to "blow out" candles → confetti
└────────┬─────────┘
         │ Auto-advance after confetti
         ▼
┌──────────────────┐
│  Envelope Page    │  ← Animated envelope with wax seal
│  "Klik membuka"  │     Tap to open
└────────┬─────────┘
         │ User tap
         ▼
┌──────────────────┐
│   Letter Page     │  ← Typing love letter + YouTube embed
│  + Photo Cards    │     + Scratch-to-reveal photo gallery
│  + YouTube Song   │     Background music pauses for YouTube
└──────────────────┘
```

### 2.1 Page Transitions

All page transitions use a shared animation system:
- **Exit**: Scale down (0.95) + fade out + slide up (800ms)
- **Enter**: Scale up (1.05→1) + fade in + slide down (800ms)
- Easing: `cubic-bezier(0.16, 1, 0.3, 1)` (spring-like)

---

## 3. Feature List

### 3.1 Core Features

| # | Feature | Page | Priority |
|---|---|---|---|
| 1 | Loading Screen (Gold Monogram) | Loading | P0 |
| 2 | Welcome Screen (Invitation) | Welcome | P0 |
| 3 | Lock Screen with Passcode | Lock | P0 |
| 4 | Background Music (Autoplay) | Global | P0 |
| 5 | Floating Hearts Canvas | Global | P1 |
| 6 | Fireworks Animation | Fireworks | P0 |
| 7 | Photo Heart Mosaic | Fireworks | P1 |
| 8 | Birthday Cake with Candles | Cake | P0 |
| 9 | Confetti Burst | Cake | P1 |
| 10 | Envelope Animation | Envelope | P1 |
| 11 | Love Letter Typing Effect | Letter | P0 |
| 12 | YouTube Video Embed | Letter | P1 |
| 13 | Scratch-to-Reveal Photo Cards | Letter | P1 |
| 14 | Music Toggle Button | Global | P0 |
| 15 | Responsive Mobile Layout | Global | P0 |
| 16 | Page Transition Animations | Global | P1 |

### 3.2 Feature Details

#### Feature 1: Loading Screen
- Fullscreen cinematic loading with deep navy-purple gradient
- Gold metallic "Z" monogram (Playfair Display serif, gold gradient shimmer)
- Animated progress bar (cubic ease-out: fast start, slow finish)
- Smart loading duration: completes only when BOTH conditions met:
  - Critical assets preloaded (flower_bouquet.png)
  - Minimum 1500ms elapsed (premium feel)
- 10 CSS-animated star particles (opacity twinkle, staggered delays)
- Smooth fade-out transition (600ms) to Welcome Screen
- No canvas, no requestAnimationFrame — CSS-only animations

#### Feature 2: Welcome Screen
- Fullscreen luxury invitation with same dark gradient background
- Staggered fade-in content:
  - "YOU ARE CORDIALLY INVITED" (gold, letter-spaced uppercase)
  - "A Little Surprise" (large Playfair Display, gold gradient text)
  - "Made With Love" (italic Playfair Display, gold)
  - Decorative heart divider (♥)
  - "TAP ANYWHERE TO BEGIN" (pulsing opacity) + 👆 bounce icon
- Full-screen tap target (entire viewport clickable)
- User tap triggers background music (definitive mobile audio gesture)
- Transitions to Lock Screen via page transition animation
- Keyboard accessible (Enter/Space)

#### Feature 3: Lock Screen
- 4-digit passcode keypad with numpad layout
- Glassmorphism-styled buttons with tap feedback
- Animated heart lock icon
- Hint text: "Tanggal Lahir Cowok Kamu"
- Success/error states with visual feedback and shake animation
- Auto-advances to Fireworks page after 1.8s on success

#### Feature 4: Background Music
- Singleton audio manager (module-level, outside React lifecycle)
- Playback triggered by Welcome Screen tap (valid user gesture)
- No mount-level autoplay attempts — welcome tap is definitive
- Seamless continuity across page transitions
- Auto-pauses on Letter page (for YouTube audio)
- Audio preload set to "metadata" (reduces initial bandwidth)

#### Feature 3: Floating Hearts Canvas
- Canvas-based particle system
- 18 particles on mobile, 75 on desktop
- Heart-shaped particles with random hue, size, opacity, rotation
- Sway motion with sine-wave amplitude
- Hidden during Fireworks and Letter pages

#### Feature 6: Fireworks Animation
- Canvas-based firework rockets with particle explosions
- 10 fireworks on mobile, 30 on desktop
- Staggered launch delays
- Color palette: pink/rose hues (HSL 330°+)
- Trail rendering with fading

#### Feature 7: Photo Heart Mosaic
- Photos arranged in mathematical heart curve shape
- Parametric heart equation: `x = 16sin³(t)`, `y = -(13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t))`
- Circular photo frames with staggered appear animation
- Center text: "For: My Love / From: Sayang mu"

#### Feature 6: Birthday Cake
- CSS-only cake with curved letter layout
- Animated flickering candle flames
- "HAPPY" row with candles, "BIRTHDAY" row below
- Curved text layout using transform calculations
- Neon glow effect on letters

#### Feature 7: Confetti Burst
- Three-stage confetti using `canvas-confetti` library
- Center burst (120 particles)
- Left angled burst (60 particles, 200ms delay)
- Right angled burst (60 particles, 200ms delay)

#### Feature 8: Envelope Animation
- SVG-based envelope with gradient fills
- Wax seal with heart emblem
- Wiggle idle animation
- Hover/tap increases wiggle intensity
- Decorative sparkle elements

#### Feature 9: Love Letter Typing Effect
- Character-by-character typing at 50ms/char
- Blinking cursor during typing
- Styled as paper with horizontal ruled lines and left margin
- Signature fades in after typing completes
- Script font for title/signature, body font for content

#### Feature 10: YouTube Embed
- Embedded YouTube player (iframe)
- Autoplay enabled via URL parameter
- Background music auto-pauses when Letter page loads

#### Feature 11: Scratch-to-Reveal Photo Cards
- Polaroid-style photo cards with blurred preview
- Lock overlay with 🔒 icon and "Buka Foto" hint
- Click opens modal with scratch canvas
- Canvas scratch mechanic using `destination-out` compositing
- 36px round brush, touch-friendly
- Progress detection (65% cleared = revealed)
- Revealed badge animation
- Card unlock animation: shake → fade overlay → unblur photo

#### Feature 12: Music Toggle Button
- Fixed position: top-right corner
- Glassmorphism style matching design system
- 🎵 (playing) / 🔇 (muted) emoji icons
- Playing state: glowing pulse border animation
- Spinning icon animation when playing
- z-index 250 (above all modals)

---

## 4. Functional Requirements

### 4.1 Lock Screen

| Aspect | Requirement |
|---|---|
| **Input** | 4-digit numeric passcode via on-screen keypad |
| **Output** | Success: welcome message → page transition. Error: shake + red highlight |
| **Interactions** | Tap digit (0-9), backspace (⌫), clear (C) |
| **Validation** | Compare against `CONFIG.PASSCODE` ("1606") |
| **Edge Cases** | - Cannot enter more than 4 digits |
|  | - Keys disabled during success animation |
|  | - Error auto-clears after 1.2s |
|  | - Multiple rapid taps are handled gracefully |

### 4.2 Background Music

| Aspect | Requirement |
|---|---|
| **Input** | `/music.mp3` from public directory |
| **Output** | Continuous looped audio playback |
| **Interactions** | Toggle via floating button |
| **Behavior** | Attempts autoplay → defers to first gesture if blocked |
| **Edge Cases** | - Only ONE Audio instance exists at any time |
|  | - No restart on page transitions |
|  | - Auto-pauses on Letter page |
|  | - No duplicate playback |
|  | - Memory cleanup on destroy |

### 4.3 Scratch-to-Reveal

| Aspect | Requirement |
|---|---|
| **Input** | User touch/mouse drag on canvas |
| **Output** | Progressively reveals photo underneath |
| **Interactions** | Draw/scratch on canvas overlay |
| **Detection** | Samples every 32nd pixel, 65% threshold |
| **Edge Cases** | - Scroll locked while modal open |
|  | - Touch events prevent default to avoid scroll |
|  | - Canvas resizes on window resize |
|  | - ESC key closes modal |
|  | - Click outside modal closes it |

---

## 5. Non-Functional Requirements

### 5.1 Performance Targets

| Metric | Target |
|---|---|
| First Contentful Paint (FCP) | < 2 seconds |
| Frames Per Second (FPS) | 60 FPS on mid-range Android |
| JavaScript Bundle Size | < 200KB gzipped |
| Total Page Weight | < 5MB (including photos) |
| Time to Interactive (TTI) | < 3 seconds on 4G |

### 5.2 Mobile Responsiveness

| Breakpoint | Behavior |
|---|---|
| ≤ 480px | Compact cake, smaller heart container, single-column letter layout |
| ≤ 768px | Mobile-optimized: no backdrop-filter, simplified glow, single-column grid |
| ≤ 570px (height) | Ultra-compact lock screen for iPhone SE / small Android |
| 571-650px (height) | Compact lock screen |
| 651-800px (height) | Standard lock screen |

### 5.3 Mobile Performance Optimizations

- Backdrop-filter disabled on mobile (expensive GPU operation)
- Heart canvas: 18 particles (vs 75 desktop)
- Fireworks: 10 rockets (vs 30 desktop)
- Simplified text-shadow (2 layers vs 6 layers)
- `will-change: transform` on animated elements
- `contain: layout style` on page containers

### 5.4 Accessibility

| Requirement | Implementation |
|---|---|
| Keyboard support | Keypad buttons have `aria-label` |
| Reduced motion | `prefers-reduced-motion` disables all animations |
| Touch targets | Minimum 42px (keypad, music button) |
| Color contrast | Light text on dark background |
| Screen readers | Music button has descriptive `title` and `aria-label` |

### 5.5 Browser Compatibility

| Browser | Version | Status |
|---|---|---|
| Chrome (Desktop) | 90+ | ✅ Fully supported |
| Chrome (Android) | 90+ | ✅ Fully supported |
| Safari (iOS) | 14+ | ✅ Fully supported |
| Firefox | 90+ | ✅ Fully supported |
| Samsung Internet | 15+ | ✅ Fully supported |
| Edge | 90+ | ✅ Fully supported |

---

## 6. Technical Architecture

### 6.1 Folder Structure

```
ultah/
├── index.html                # Entry HTML with Google Fonts, meta tags
├── package.json              # Dependencies: react 18, canvas-confetti, vite
├── vite.config.js            # Vite + React plugin
├── public/
│   ├── music.mp3             # Background music file
│   ├── flower_bouquet.png    # Bouquet decoration
│   ├── letter[1-4].*         # Love letter photos
│   ├── [1-19].*              # Fireworks heart mosaic photos
│   └── vite.svg              # Favicon
├── src/
│   ├── main.jsx              # React root with StrictMode
│   ├── App.jsx               # Page router + opening flow + global layout
│   ├── App.css               # (Minimal, mostly unused)
│   ├── index.css             # All styles (design system + components)
│   ├── config.js             # Centralized configuration
│   ├── audioManager.js       # Singleton audio engine
│   ├── hooks/
│   │   └── useMusicPlayer.js # React hook bridge for audio
│   ├── components/
│   │   ├── LoadingScreen.jsx # Gold monogram + progress bar + asset preload
│   │   ├── WelcomeScreen.jsx # Luxury invitation + audio trigger
│   │   ├── LockScreen.jsx    # Passcode input page
│   │   ├── FireworksPage.jsx # Fireworks + photo heart
│   │   ├── CakePage.jsx      # Birthday cake
│   │   ├── EnvelopePage.jsx  # Envelope animation
│   │   ├── LetterPage.jsx    # Letter + YouTube + scratch cards
│   │   └── HeartCanvas.jsx   # Floating hearts background
│   └── assets/
│       └── react.svg
└── docs/
    ├── PRD.md                # This document
    └── TECHNICAL.md          # Developer documentation
```

### 6.2 Component Hierarchy

```
<React.StrictMode>
  └── <App>                              ← Page state manager + opening flow + audio
      │
      ├── [Early Return] if page === 'loading':
      │   └── <LoadingScreen />          ← Gold "Z" + progress bar (no heavy components)
      │
      ├── [Early Return] if page === 'welcome':
      │   └── <WelcomeScreen />          ← Luxury invitation (no heavy components)
      │
      └── [Main Experience] if page >= 'lock':
          ├── <HeartCanvas />            ← Canvas particle background
          ├── <button.music-btn />       ← Music toggle
          └── <div.app-container>        ← Animated page container
              ├── <LockScreen />         ← if page === 'lock'
              ├── <FireworksPage />      ← if page === 'fireworks'
              ├── <CakePage />           ← if page === 'cake'
              ├── <EnvelopePage />       ← if page === 'envelope'
              └── <LetterPage>           ← if page === 'letter'
                  ├── <TypingLetter />   ← Memoized letter content
                  ├── <YouTubeSection /> ← Memoized iframe
                  ├── <PhotoCard /> × 4  ← Memoized card grid
                  └── <ScratchModal />   ← Portal to body (conditional)
```

### 6.3 State Management Strategy

| State | Location | Scope |
|---|---|---|
| Current page | `App` → `useState('loading')` | Global |
| Page exit animation | `App` → `useState(false)` | Global |
| Audio play/pause | `audioManager.js` (module) | Global (external store) |
| Loading progress | `LoadingScreen` → `useState` | Local |
| Loading fade-out | `LoadingScreen` → `useState` | Local |
| Passcode input | `LockScreen` → `useState` | Local |
| Candle blown state | `CakePage` → `useState` | Local |
| Letter typed text | `LetterPage` → `useState` | Local |
| Scratch progress | `ScratchModal` → canvas state | Local |
| Photo reveal state | `LetterPage` → `useState(Set)` | Local |

### 6.4 Asset Loading Strategy

**Three-phase loading:**

| Phase | When | What |
|---|---|---|
| Critical preload | Loading Screen (0-1.5s) | `flower_bouquet.png`, audio metadata, fonts |
| User entry | Welcome Screen tap | Music buffering begins via `audio.play()` |
| Background preload | After lock screen renders | All fireworks/cake/scratch photos via `requestIdleCallback` in batches of 4 |

- **Photos**: Loaded from `/public` directory, served as static assets by Vite
- **Lazy loading**: `loading="lazy"` on all `<img>` tags for scroll-based pages
- **Music**: `Audio.preload = 'metadata'` — only metadata loaded initially; full buffering on first `play()`
- **Fonts**: Google Fonts with `preconnect` hints in HTML head
- **No dynamic imports**: All components are statically imported (small app size)

### 6.5 Audio Management Strategy

```
audioManager.js (Singleton Module)
├── Creates ONE Audio('/music.mp3') at import time (preload='metadata')
├── Exposes: tryPlay(), pause(), toggle(), getIsPlaying()
├── Subscriber pattern: subscribe()/unsubscribe()
├── Mobile strategy:
│   ├── Welcome Screen tap calls tryPlay() — valid user gesture ✅
│   ├── audio.play() succeeds in gesture call stack
│   ├── Fallback: if rejected → set pendingPlay = true
│   └── Global listeners catch next gesture → play → clear flag
└── React bridge: useMusicPlayer hook
    └── useSyncExternalStore(subscribe, getSnapshot)
```

### 6.6 Animation Strategy

| Animation Type | Technology | Used In |
|---|---|---|
| Gold shimmer | CSS background-position | LoadingScreen monogram |
| Progress bar | CSS width transition | LoadingScreen |
| Star twinkle | CSS opacity keyframes | LoadingScreen, WelcomeScreen |
| Staggered fade-in | CSS opacity + translateY | WelcomeScreen |
| Tap icon bounce | CSS translateY keyframes | WelcomeScreen |
| Tap text pulse | CSS opacity keyframes | WelcomeScreen |
| Loading fade-out | CSS opacity transition | LoadingScreen |
| Page transitions | CSS keyframes | App container |
| Fireworks | Canvas 2D API | FireworksPage |
| Floating hearts | Canvas 2D API | HeartCanvas |
| Candle flicker | CSS keyframes | CakePage |
| Neon glow pulse | CSS keyframes | CakePage |
| Envelope wiggle | CSS keyframes | EnvelopePage |
| Letter typing | setInterval + state | LetterPage |
| Scratch reveal | Canvas composite ops | ScratchModal |
| Confetti | canvas-confetti lib | CakePage (trigger) |
| Photo appear | CSS keyframes + delay | FireworksPage |
| Lock shake | CSS keyframes | LockScreen |

---

## 7. Performance Optimization Strategy

### 7.1 Lazy Loading
- All images use `loading="lazy"` attribute
- YouTube iframe only renders on Letter page
- Scratch modal renders on-demand via conditional

### 7.2 Memoization
- `CakePage` wrapped in `React.memo`
- `Candle` component wrapped in `React.memo`
- `TypingLetter` wrapped in `React.memo` (isolates re-renders from parent)
- `YouTubeSection` wrapped in `React.memo` (prevents iframe reload)
- `PhotoCard` wrapped in `React.memo`
- `getHeartPoints` computed via `useMemo`

### 7.3 Render Optimization
- `useCallback` on all event handlers in App
- `useSyncExternalStore` for audio state (no unnecessary re-renders)
- Canvas animations use `requestAnimationFrame` with cleanup
- Particle arrays use swap-and-pop removal (O(1) vs splice O(n))
- Scratch progress check throttled to 100ms intervals
- Pixel sampling with step=32 for progress detection

### 7.4 Mobile Optimizations
- Reduced particle counts (18 hearts, 10 fireworks)
- Disabled `backdrop-filter` (GPU-expensive)
- Simplified text shadows (2 layers vs 6)
- `contain: layout style` on page containers
- `will-change: transform` on animated elements
- `-webkit-tap-highlight-color: transparent` on buttons

### 7.5 Animation Optimizations
- Canvas animations skip frames when `document.hidden`
- HeartCanvas clears and polls when `visible=false`
- No `setInterval` for canvas — pure `requestAnimationFrame` loop
- CSS animations use `transform` and `opacity` only (compositor-only properties)

---

## 8. Deployment Documentation

### 8.1 Environment Variables

This project has **no environment variables**. All configuration is in `src/config.js`:

```js
CONFIG.PASSCODE       // "1606" — Lock screen passcode
CONFIG.TO_NAME        // "My Love" — Recipient name
CONFIG.FROM_NAME      // "Sayang mu" — Sender name
CONFIG.LOVE_LETTER    // Full letter text
CONFIG.YOUTUBE_URL    // YouTube embed URL
CONFIG.PHOTOS         // Letter page photo array
CONFIG.FIREWORKS_PHOTOS // Heart mosaic photo array
```

### 8.2 Build Process

```bash
# Install dependencies
npm install

# Development server (http://localhost:5173)
npm run dev

# Production build (outputs to /dist)
npm run build

# Preview production build locally
npm run preview

# Lint check
npm run lint
```

### 8.3 Production Build Output

```
dist/
├── index.html          # Minified HTML
├── assets/
│   ├── index-[hash].js # Bundled + minified JS
│   └── index-[hash].css# Bundled + minified CSS
├── music.mp3           # Copied from public/
├── *.jpeg, *.png       # All photos copied from public/
└── vite.svg            # Favicon
```

### 8.4 Vercel Deployment

1. **Connect repository** to Vercel
2. **Framework Preset**: Vite
3. **Build Command**: `npm run build`
4. **Output Directory**: `dist`
5. **Install Command**: `npm install`
6. No environment variables required

**Vercel Configuration** (optional `vercel.json`):
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

### 8.5 Custom Domain (Optional)

1. In Vercel dashboard → Settings → Domains
2. Add custom domain
3. Configure DNS (CNAME or A record)
4. SSL is automatically provisioned

---

## Appendix A: Configuration Reference

| Key | Type | Default | Description |
|---|---|---|---|
| `PASSCODE` | string | `"1606"` | 4-digit lock screen passcode |
| `TO_NAME` | string | `"My Love"` | Displayed in fireworks heart |
| `FROM_NAME` | string | `"Sayang mu"` | Displayed in fireworks heart |
| `LOVE_LETTER` | string | (long text) | Love letter content |
| `YOUTUBE_URL` | string | YouTube URL | Embed URL for letter page |
| `PHOTOS` | array | 4 items | `{src, caption}` for scratch cards |
| `FIREWORKS_PHOTOS` | array | 25 items | Photo URLs for heart mosaic |

## Appendix B: Asset Requirements

| Asset | Format | Max Size | Notes |
|---|---|---|---|
| Music | MP3 | 2MB | Looping-friendly, ~1.5MB current |
| Photos (scratch) | JPEG/PNG | 500KB each | Square aspect ratio preferred |
| Photos (mosaic) | JPEG/PNG | 1MB each | Will be displayed at 24-40px circles |
| Flower bouquet | PNG | 500KB | Transparent background |

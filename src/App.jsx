import { useState, useEffect, useCallback } from 'react'
import LoadingScreen from './components/LoadingScreen'
import WelcomeScreen from './components/WelcomeScreen'
import HeartCanvas from './components/HeartCanvas'
import LockScreen from './components/LockScreen'
import FireworksPage from './components/FireworksPage'
import CakePage from './components/CakePage'
import EnvelopePage from './components/EnvelopePage'
import LetterPage from './components/LetterPage'
import { useMusicPlayer } from './hooks/useMusicPlayer'
import audioManager from './audioManager'
import confetti from 'canvas-confetti'
import './index.css'

/**
 * Background-preload non-critical assets after user enters the main experience.
 * Uses requestIdleCallback when available, falls back to setTimeout(0).
 */
function preloadSecondaryAssets() {
  const schedule = typeof requestIdleCallback === 'function'
    ? requestIdleCallback
    : (fn) => setTimeout(fn, 0)

  const secondaryImages = [
    '/1.jpeg', '/2.jpeg', '/3.jpeg', '/4.jpeg', '/5.jpeg', '/6.jpeg',
    '/7.png', '/8.png', '/9.png', '/10.png', '/11.png',
    '/12.png', '/13.png', '/14.png', '/15.png',
    '/16.jpeg', '/17.jpeg', '/18.jpeg', '/19.jpeg',
    '/6.png',
    '/letter1.png', '/letter2.jpeg', '/letter3.jpeg', '/letter4.jpeg',
  ]

  // Preload in small batches to avoid blocking main thread
  let index = 0
  const BATCH_SIZE = 4

  function loadBatch() {
    const batch = secondaryImages.slice(index, index + BATCH_SIZE)
    if (batch.length === 0) return

    batch.forEach((url) => {
      const img = new Image()
      img.src = url
    })

    index += BATCH_SIZE

    if (index < secondaryImages.length) {
      schedule(loadBatch)
    }
  }

  schedule(loadBatch)
}

export default function App() {
  // Opening flow: 'loading' → 'crossfade' → 'welcome' → null (main experience)
  const [openingPhase, setOpeningPhase] = useState('loading')

  // Main experience page state
  const [page, setPage] = useState('lock')
  const [exiting, setExiting] = useState(false)
  const { isPlaying, toggle } = useMusicPlayer()

  const goTo = useCallback((nextPage, delay = 0) => {
    setExiting(true)
    setTimeout(() => {
      setPage(nextPage)
      setExiting(false)
    }, delay || 600)
  }, [])

  // ─── Opening flow handlers ─────────────────────────────────────────────────

  // Loading complete → start crossfade (both screens visible simultaneously)
  const CROSSFADE_DURATION = 2000
  const handleLoadingComplete = useCallback(() => {
    setOpeningPhase('crossfade')
    // After crossfade duration, unmount loading screen
    setTimeout(() => {
      setOpeningPhase('welcome')
    }, CROSSFADE_DURATION)
  }, [])

  // Welcome tap → start music + enter main experience
  const handleWelcomeStart = useCallback(() => {
    // This tap is the definitive user gesture for mobile audio
    audioManager.tryPlay()
    setOpeningPhase(null)

    // Begin background preloading non-critical assets
    preloadSecondaryAssets()
  }, [])

  // ─── Main experience handlers ──────────────────────────────────────────────

  const handleUnlock = useCallback(() => {
    // Ensure audio plays on the unlock gesture (redundant but safe)
    audioManager.tryPlay()
    goTo('fireworks', 800)
  }, [goTo])

  const handleFireworksDone = useCallback(() => {
    goTo('cake', 600)
  }, [goTo])

  const handleCakeClick = useCallback(() => {
    // Confetti burst!
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.5 },
      colors: ['#ff4d6d', '#ffb703', '#ff8fa3', '#ffd93d', '#ff6b9d', '#c77dff'],
    })
    setTimeout(() => confetti({
      particleCount: 60,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.5 },
      colors: ['#ff4d6d', '#ffb703', '#ff8fa3'],
    }), 200)
    setTimeout(() => confetti({
      particleCount: 60,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.5 },
      colors: ['#ff4d6d', '#ffb703', '#ff8fa3'],
    }), 200)
    goTo('envelope', 1500)
  }, [goTo])

  const handleEnvelopeOpen = useCallback(() => {
    goTo('letter', 600)
  }, [goTo])

  // Automatically pause background music when entering LetterPage to support Youtube audio
  useEffect(() => {
    if (page === 'letter') {
      audioManager.pause()
    }
  }, [page])

  // ─── Opening flow render ───────────────────────────────────────────────────
  // Early return: Do NOT mount HeartCanvas, MusicButton, or any heavy components

  if (openingPhase !== null) {
    return (
      <>
        {/* Welcome screen sits behind loading (z-index: 500) — revealed when loading fades out */}
        {(openingPhase === 'crossfade' || openingPhase === 'welcome') && (
          <WelcomeScreen onStart={handleWelcomeStart} />
        )}

        {/* Loading screen overlays welcome (z-index: 501) — fades out during crossfade */}
        {(openingPhase === 'loading' || openingPhase === 'crossfade') && (
          <LoadingScreen
            onComplete={handleLoadingComplete}
            fadeOut={openingPhase === 'crossfade'}
          />
        )}
      </>
    )
  }

  // ─── Main experience ──────────────────────────────────────────────────────

  return (
    <>
      {/* Falling hearts background — hidden behind opaque full-screen pages */}
      <HeartCanvas visible={page !== 'fireworks' && page !== 'letter'} />

      {/* Music toggle button — always visible and layered above modals */}
      <button
        className={`music-btn ${isPlaying ? 'music-btn--playing' : ''}`}
        onClick={toggle}
        title={isPlaying ? 'Matikan musik' : 'Nyalakan musik'}
        aria-label={isPlaying ? 'Pause music' : 'Play music'}
        id="music-toggle-btn"
      >
        <span className={isPlaying ? 'music-icon-spin' : ''}>
          {isPlaying ? '🎵' : '🔇'}
        </span>
      </button>

      {/* Page content */}
      <div className={`app-container ${exiting ? 'page-exit' : 'page-enter'}`}>
        {page === 'lock' && (
          <LockScreen onUnlock={handleUnlock} />
        )}

        {page === 'fireworks' && (
          <FireworksPage onComplete={handleFireworksDone} />
        )}

        {page === 'cake' && (
          <CakePage onCakeClick={handleCakeClick} />
        )}

        {page === 'envelope' && (
          <EnvelopePage onOpen={handleEnvelopeOpen} />
        )}

        {page === 'letter' && (
          <LetterPage />
        )}
      </div>
    </>
  )
}

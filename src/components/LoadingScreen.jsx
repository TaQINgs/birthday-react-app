import { useEffect, useRef, useState } from 'react'

/**
 * CRITICAL ASSETS — preloaded during loading screen.
 * Only lock-screen-adjacent assets. Everything else stays lazy-loaded.
 */
const CRITICAL_IMAGES = [
  '/flower_bouquet.png',
]

/** Minimum loading duration (ms) for premium feel */
const MIN_LOADING_MS = 1500

/**
 * Preload an array of image URLs.
 * Returns a Promise that resolves when ALL images have loaded (or errored).
 */
function preloadImages(urls) {
  return Promise.all(
    urls.map(
      (url) =>
        new Promise((resolve) => {
          const img = new Image()
          img.onload = resolve
          img.onerror = resolve // Don't block on failed loads
          img.src = url
        })
    )
  )
}

/**
 * LoadingScreen — Premium cinematic loading with gold "Z" monogram.
 *
 * Smart loading: finishes only when BOTH conditions met:
 *  1. Critical assets have finished preloading
 *  2. Minimum 1500ms has elapsed (premium feel)
 *
 * The parent controls fade-out via the `fadeOut` prop for crossfade timing.
 *
 * Performance:
 *  - 10 CSS-animated star dots (opacity only, staggered delays)
 *  - Progress bar via CSS width transition
 *  - No canvas, no requestAnimationFrame, no blur/filter
 */
export default function LoadingScreen({ onComplete, fadeOut = false }) {
  const [progress, setProgress] = useState(0)
  const timerRef = useRef(null)
  const intervalRef = useRef(null)
  const completedRef = useRef(false)

  useEffect(() => {
    let assetsReady = false
    let minTimeReady = false

    // ─── Asset preloading ───
    preloadImages(CRITICAL_IMAGES).then(() => {
      assetsReady = true
      checkDone()
    })

    // ─── Minimum timer ───
    timerRef.current = setTimeout(() => {
      minTimeReady = true
      checkDone()
    }, MIN_LOADING_MS)

    // ─── Progress bar animation (visual only) ───
    // Animate from 0→90% over min duration, jump to 100% on complete
    const totalSteps = 30
    const stepDuration = MIN_LOADING_MS / totalSteps
    let step = 0

    intervalRef.current = setInterval(() => {
      step++
      if (step >= totalSteps) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
        return
      }
      // Ease-out curve: fast start, slow end
      const t = step / totalSteps
      const eased = 1 - Math.pow(1 - t, 3) // cubic ease-out
      setProgress(Math.round(eased * 90)) // Cap at 90% until done
    }, stepDuration)

    function checkDone() {
      if (!assetsReady || !minTimeReady) return
      if (completedRef.current) return
      completedRef.current = true

      // Jump to 100%
      setProgress(100)

      // Clear interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }

      // Brief pause at 100%, then signal parent to start crossfade
      setTimeout(() => {
        onComplete()
      }, 300)
    }

    return () => {
      // ─── Cleanup ───
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [onComplete])

  useEffect(() => {
    console.log('fadeOut =', fadeOut)
  }, [fadeOut])

  useEffect(() => {
    return () => {
      console.log('LoadingScreen unmounted')
    }
  }, [])

  return (
    <div className={`loading-screen ${fadeOut ? 'loading-screen--fade-out' : ''}`}>
      {/* Star particles (CSS-only, 10 elements) */}
      <div className="opening-stars" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <div
            key={i}
            className="opening-star"
            style={{ '--star-index': i }}
          />
        ))}
      </div>

      {/* Center content */}
      <div className="loading-content">
        {/* Gold monogram */}
        <div className="loading-monogram">A</div>

        {/* Loading text */}
        <div className="loading-text">Loading...</div>

        {/* Progress bar */}
        <div className="loading-progress-track">
          <div
            className="loading-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Percentage */}
        <div className="loading-percent">{progress}%</div>
      </div>
    </div>
  )
}

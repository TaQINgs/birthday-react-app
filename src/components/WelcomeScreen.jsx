import { useRef, useState, useEffect } from 'react'

/**
 * WelcomeScreen — Luxury invitation screen.
 *
 * The user's tap on this screen is the definitive first user gesture
 * that triggers background music on mobile browsers.
 *
 * Performance:
 *  - All content appears instantly (no staggered animations)
 *  - 10 CSS star particles (shared class with LoadingScreen)
 *  - No canvas, no requestAnimationFrame, no blur/filter
 *  - Full-screen click target
 *
 * Cleanup:
 *  - No event listeners to clean up (uses React onClick)
 *  - Stars are CSS-only (no JS animation)
 */
export default function WelcomeScreen({ onStart }) {
  const hasStartedRef = useRef(false)

  const handleTap = () => {
    // Prevent double-tap
    if (hasStartedRef.current) return
    hasStartedRef.current = true
    onStart()
  }

  const [fadeIn, setFadeIn] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeIn(true)
    }, 50)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      className={`welcome-screen ${fadeIn ? 'welcome-screen--fade-in' : ''}`}
      onClick={handleTap}
      onTouchEnd={(e) => {
        // Prevent ghost click on mobile
        e.preventDefault()
        handleTap()
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleTap()
        }
      }}
      aria-label="Tap to begin the experience"
    >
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

      {/* All content appears together — no staggered animations */}
      <div className="welcome-content">
        <p className="welcome-subtitle">
          YOU ARE CORDIALLY INVITED
        </p>

        <h1 className="welcome-title">
          A Little Surprise
        </h1>

        <p className="welcome-made-with">
          Made With Love
        </p>

        <div className="welcome-heart-divider">
          ♥
        </div>

        <div className="welcome-tap-area">
          <span className="welcome-tap-icon">👆</span>
          <p className="welcome-tap-text">TAP ANYWHERE TO BEGIN</p>
        </div>
      </div>
    </div>
  )
}

import { useState, useRef, useEffect, useCallback } from 'react'
import HeartCanvas from './components/HeartCanvas'
import LockScreen from './components/LockScreen'
import FireworksPage from './components/FireworksPage'
import CakePage from './components/CakePage'
import EnvelopePage from './components/EnvelopePage'
import LetterPage from './components/LetterPage'
import confetti from 'canvas-confetti'
import './index.css'

// Page flow: lock → fireworks → cake → envelope → letter
const PAGES = ['lock', 'fireworks', 'cake', 'envelope', 'letter']

export default function App() {
  const [page, setPage] = useState('lock')
  const [exiting, setExiting] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const audioRef = useRef(null)

  const goTo = useCallback((nextPage, delay = 0) => {
    setExiting(true)
    setTimeout(() => {
      setPage(nextPage)
      setExiting(false)
    }, delay || 600)
  }, [])

  const handleUnlock = useCallback(() => {
    // Start audio
    if (audioRef.current) {
      audioRef.current.volume = 0.5
      audioRef.current.play().catch(() => { })
    }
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

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !audioRef.current.muted
      setIsMuted(!isMuted)
    }
  }

  useEffect(() => {
    if (page === 'letter') {
      if (audioRef.current) {
        audioRef.current.pause()
      }
    }
  }, [page])

  const showMusicBtn = page !== 'lock' && page !== 'fireworks' && page !== 'letter'

  return (
    <>
      {/* Falling hearts background — always visible */}
      <HeartCanvas />

      {/* Background audio */}
      <audio
        ref={audioRef}
        loop
        src="/music.mp3"
      />

      {/* Music toggle button */}
      {showMusicBtn && (
        <button className="music-btn" onClick={toggleMute} title={isMuted ? 'Nyalakan musik' : 'Matikan musik'}>
          {isMuted ? '🔇' : '🎵'}
        </button>
      )}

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

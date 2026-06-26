import { useState, useEffect, useRef, memo, useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { CONFIG } from '../config'

const PhotoCard = memo(function PhotoCard({ photo, index, onClick, unlocked, unlocking }) {
  const handleClick = () => {
    if (onClick) {
      onClick(index)
    }
  }

  return (
    <div
      className={`photo-card ${unlocked ? 'photo-card--unlocked' : ''} ${unlocking ? 'photo-card--unlocking' : ''}`}
      style={{
        transform: `rotate(${(index % 2 === 0 ? 1 : -1) * (index * 1.5 + 1.5)}deg)`,
        animationDelay: `${index * 0.15}s`,
      }}
      onClick={unlocked ? undefined : handleClick}
      title={unlocked ? photo.caption : 'Klik untuk buka foto! 💖'}
    >
      <div className="photo-card-img-wrapper">
        <img src={photo.src} alt={photo.caption} className="photo-card-img-blur" draggable={false} loading='lazy' />
        {!unlocked && (
          <div className={`photo-card-lock-overlay ${unlocking ? 'lock-overlay--unlocking' : ''}`}>
            <span className="lock-icon">{unlocking ? '🔓' : '🔒'}</span>
            {!unlocking && <span className="click-hint">Buka Foto</span>}
          </div>
        )}
      </div>
      <div className="photo-card-caption">{photo.caption}</div>
    </div>
  )
})

function ScratchModal({ photo, onClose, onRevealed }) {
  const canvasRef = useRef(null)
  const isDrawing = useRef(false)
  const lastX = useRef(0)
  const lastY = useRef(0)
  const [isFullyRevealed, setIsFullyRevealed] = useState(false)
  const hasNotified = useRef(false)
  const lastCheckRef = useRef(0)

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleEsc)

    return () => {
      window.removeEventListener('keydown', handleEsc)
    }
  }, [onClose])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const initCanvas = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width
      canvas.height = rect.height

      // Fill canvas with silver/gray texture
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
      grad.addColorStop(0, '#d8d8d8')
      grad.addColorStop(0.5, '#b0b0b0')
      grad.addColorStop(1, '#8e8e8e')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Add noise speckles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)'
      for (let i = 0; i < 150; i++) {
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2)
      }
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)'
      for (let i = 0; i < 150; i++) {
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2)
      }

      // Add Scratch Text
      ctx.fillStyle = '#4a0e2a'
      ctx.font = 'bold 15px Outfit, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Gosok di sini! ✨', canvas.width / 2, canvas.height / 2)

      // Ensure composite is source-over initially
      ctx.globalCompositeOperation = 'source-over'
    }

    const timer = setTimeout(initCanvas, 150)

    window.addEventListener('resize', initCanvas)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', initCanvas)
    }
  }, [])

  // Scroll lock effect targeting only the actual scroll container (.letter-page)
  useEffect(() => {
    const scrollContainer = document.querySelector('.letter-page')
    if (!scrollContainer) return

    scrollContainer.classList.add('scroll-locked')

    return () => {
      scrollContainer.classList.remove('scroll-locked')
    }
  }, [])

  // Notify parent once when fully revealed
  useEffect(() => {
    if (isFullyRevealed && !hasNotified.current) {
      hasNotified.current = true
      onRevealed()
    }
  }, [isFullyRevealed, onRevealed])

  const getCoordinates = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return null

    const rect = canvas.getBoundingClientRect()
    let clientX, clientY

    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else if (e.changedTouches && e.changedTouches.length > 0) {
      clientX = e.changedTouches[0].clientX
      clientY = e.changedTouches[0].clientY
    } else {
      clientX = e.clientX
      clientY = e.clientY
    }

    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  const scratch = (x1, y1, x2, y2) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineWidth = 36
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()

    const now = Date.now()

    if (now - lastCheckRef.current > 100) {
      checkProgress()
      lastCheckRef.current = now
    }
  }

  const checkProgress = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const imgData = ctx.getImageData(0, 0, width, height)
    const pixels = imgData.data
    let clearedCount = 0
    const step = 32

    let totalSampled = 0
    for (let i = 3; i < pixels.length; i += 4 * step) {
      totalSampled++
      if (pixels[i] === 0) {
        clearedCount++
      }
    }

    const percent = (clearedCount / totalSampled) * 100

    if (percent > 65) {
      setIsFullyRevealed(true)
    }
  }

  const handleStart = (e) => {
    isDrawing.current = true
    const coords = getCoordinates(e)
    if (coords) {
      lastX.current = coords.x
      lastY.current = coords.y
    }
  }

  const handleMove = (e) => {
    if (!isDrawing.current) return
    // Prevent screen scroll/bounce on touch devices while scratching
    if (e.cancelable) {
      e.preventDefault()
    }
    const coords = getCoordinates(e)
    if (coords) {
      scratch(lastX.current, lastY.current, coords.x, coords.y)
      lastX.current = coords.x
      lastY.current = coords.y
    }
  }

  const handleEnd = () => {
    isDrawing.current = false
  }

  return createPortal(
    <div className="scratch-modal-overlay" onClick={onClose}>
      <div className="scratch-modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="scratch-close-btn" onClick={onClose} aria-label="Tutup">
          &times;
        </button>
        <div className="scratch-photo-wrapper">
          <img src={photo.src} alt={photo.caption} draggable={false} loading='lazy' />
          {!isFullyRevealed && (
            <canvas
              ref={canvasRef}
              className="scratch-canvas"
              onMouseDown={handleStart}
              onMouseMove={handleMove}
              onMouseUp={handleEnd}
              onMouseLeave={handleEnd}
              onTouchStart={handleStart}
              onTouchMove={handleMove}
              onTouchEnd={handleEnd}
            />
          )}
        </div>
        <div className="scratch-caption">{photo.caption}</div>
        {isFullyRevealed && (
          <div className="scratch-success-badge">Revealed! ❤️</div>
        )}
      </div>
    </div>,
    document.body
  )
}

// Memoized typing letter component — isolates re-renders to just the text area
const TypingLetter = memo(function TypingLetter({ displayedText, showSig }) {
  return (
    <div className="letter-paper">
      <div className="letter-paper-lines" />
      <h2 className="letter-title">💌 Surat Untukmu</h2>
      <div className="letter-body">
        {displayedText}
        {!showSig && <span className="letter-cursor" />}
      </div>
      <p className={`letter-signature ${showSig ? 'visible' : ''}`}>
        — Dengan sepenuh cinta ❤️
      </p>
    </div>
  )
})

// Memoized YouTube section — never re-renders
const YouTubeSection = memo(function YouTubeSection() {
  return (
    <div className="youtube-section">
      <div className="yt-label">🎵 Lagu Kita</div>
      <iframe
        src={CONFIG.YOUTUBE_URL}
        title="Song for you"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  )
})

export default function LetterPage() {
  const [displayedText, setDisplayedText] = useState('')
  const [showSig, setShowSig] = useState(false)
  const [activePhotoIndex, setActivePhotoIndex] = useState(null)
  // Track which photo indices have been fully scratched in the modal
  const [revealedIndices, setRevealedIndices] = useState(new Set())
  // Track which photo index is currently playing the unlock animation
  const [unlockingIndex, setUnlockingIndex] = useState(null)

  const unlockTimeoutRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    return () => {
      if (unlockTimeoutRef.current) {
        clearTimeout(unlockTimeoutRef.current)
      }
    }
  }, [])

  const fullText = CONFIG.LOVE_LETTER
  const indexRef = useRef(0)

  useEffect(() => {
    const speed = 50 // ms per character (50ms reduces re-renders vs 30ms)
    const timer = setInterval(() => {
      if (indexRef.current < fullText.length) {
        setDisplayedText(fullText.slice(0, indexRef.current + 1))
        indexRef.current++
      } else {
        clearInterval(timer)
        setShowSig(true)
      }
    }, speed)
    return () => clearInterval(timer)
  }, [])

  const handleCloseModal = useCallback(() => {
    const closingIndex = activePhotoIndex
    const wasRevealed = revealedIndices.has(closingIndex)

    setActivePhotoIndex(null)

    // If the photo was scratched to completion, play the unlock animation
    if (wasRevealed) {
      setUnlockingIndex(closingIndex)
      
      if (unlockTimeoutRef.current) {
        clearTimeout(unlockTimeoutRef.current)
      }
      unlockTimeoutRef.current = setTimeout(() => {
        setUnlockingIndex(null)
      }, 1200)
    }
  }, [activePhotoIndex, revealedIndices])

  const handleRevealed = useCallback(() => {
    if (activePhotoIndex !== null) {
      setRevealedIndices(prev => new Set(prev).add(activePhotoIndex))
    }
  }, [activePhotoIndex])

  const handlePhotoClick = useCallback((index) => {
    setActivePhotoIndex(index)
  }, [])

  return (
    <div className={`letter-page ${showSig ? 'typing-done' : ''}`}>
      <div className="letter-content-grid">

        {/* Flower Bouquet */}
        <img
          src="/flower_bouquet.png"
          alt="Buket Bunga"
          className="flower-bouquet"
          loading='lazy'
        />

        {/* Letter Paper — memoized, only re-renders when text changes */}
        <TypingLetter displayedText={displayedText} showSig={showSig} />

        {/* YouTube Embed — memoized, never re-renders */}
        <YouTubeSection />

        {/* Photo Cards */}
        <div className="photo-cards-row">
          {CONFIG.PHOTOS.map((photo, i) => (
            <PhotoCard
              key={i}
              photo={photo}
              index={i}
              unlocked={revealedIndices.has(i) && unlockingIndex !== i}
              unlocking={unlockingIndex === i}
              onClick={handlePhotoClick}
            />
          ))}
        </div>

      </div>

      {/* Scratch Popup Modal */}
      {activePhotoIndex !== null && (
        <ScratchModal
          photo={CONFIG.PHOTOS[activePhotoIndex]}
          onClose={handleCloseModal}
          onRevealed={handleRevealed}
        />
      )}
    </div>
  )
}

import { useState, useEffect, useRef } from 'react'
import { CONFIG } from '../config'

function PhotoCard({ photo, index }) {
  const [revealed, setRevealed] = useState(false)
  const startX = useRef(null)

  const handlePointerDown = (e) => {
    startX.current = e.touches ? e.touches[0].clientX : e.clientX
  }

  const handlePointerUp = (e) => {
    const endX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX
    const diff = Math.abs((startX.current || 0) - endX)
    if (diff > 20 || !revealed) {
      setRevealed(true)
    }
  }

  return (
    <div
      className="photo-card"
      style={{
        transform: `rotate(${(index % 2 === 0 ? 1 : -1) * (index * 1.5 + 1.5)}deg)`,
        animationDelay: `${index * 0.15}s`,
      }}
      onMouseDown={handlePointerDown}
      onMouseUp={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchEnd={handlePointerUp}
      title="Klik atau geser untuk lihat foto!"
    >
      <img src={photo.src} alt={photo.caption} draggable={false} />
      <div className={`photo-card-overlay ${revealed ? 'hidden' : ''}`}>
        <span className="swipe-hint">👆 Tap / Geser<br />untuk lihat</span>
      </div>
      <div className="photo-card-caption">{photo.caption}</div>
    </div>
  )
}

export default function LetterPage() {
  const [displayedText, setDisplayedText] = useState('')
  const [showSig, setShowSig] = useState(false)
  const [showYT, setShowYT] = useState(false)
  const fullText = CONFIG.LOVE_LETTER
  const indexRef = useRef(0)

  useEffect(() => {
    const speed = 30 // ms per character
    const timer = setInterval(() => {
      if (indexRef.current < fullText.length) {
        setDisplayedText(fullText.slice(0, indexRef.current + 1))
        indexRef.current++
      } else {
        clearInterval(timer)
        setShowSig(true)
        setTimeout(() => setShowYT(true), 800)
      }
    }, speed)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="letter-page">
      <div className="letter-content-grid">

        {/* Flower Bouquet */}
        <img
          src="/flower_bouquet.png"
          alt="Buket Bunga"
          className="flower-bouquet"
        />

        {/* Letter Paper */}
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

        {/* YouTube Embed */}
        {showYT && (
          <div className="youtube-section">
            <div className="yt-label">🎵 Lagu Kita</div>
            <iframe
              src={CONFIG.YOUTUBE_URL}
              title="Song for you"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}

        {/* Photo Cards */}
        <div className="photo-cards-row">
          {CONFIG.PHOTOS.map((photo, i) => (
            <PhotoCard key={i} photo={photo} index={i} />
          ))}
        </div>

      </div>
    </div>
  )
}

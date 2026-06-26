import { useState, memo } from 'react'
import { CONFIG } from '../config'

const CANDLE_COLORS = ['#ff6b9d', '#ffd93d', '#6bcb77', '#4d96ff', '#ff6b6b', '#c77dff', '#ff9f43', '#ff4d6d']

const Candle = memo(function Candle({ color, isOut, rotateOffset = 0 }) {
  return (
    <div className="candle">
      <div 
        className="flame-wrapper" 
        style={{ 
          transform: `rotate(${-rotateOffset}deg)`,
          transformOrigin: 'bottom center' 
        }}
      >
        <div className={`flame ${isOut ? 'out' : ''}`} />
      </div>
      <div
        className="candle-body"
        style={{
          background: `linear-gradient(to right, ${color}cc, ${color}, ${color}cc)`,
          boxShadow: isOut ? 'none' : `0 0 8px ${color}66`,
        }}
      />
    </div>
  )
})

export default memo(function CakePage({ onCakeClick }) {
  const [candlesOut, setCandlesOut] = useState(false)

  const handleClick = () => {
    if (!candlesOut) {
      setCandlesOut(true)
      setTimeout(() => {
        onCakeClick()
      }, 1200)
    }
  }

  // Curve calculation helper
  const getCurveStyle = (index, total, baseTranslateY = 0, maxOffset = 20, maxRotate = 12) => {
    const center = (total - 1) / 2
    const x = total > 1 ? (index - center) / center : 0
    const y = x * x
    const translateY = -maxOffset * y + baseTranslateY
    const rotate = -maxRotate * x
    return {
      display: 'inline-block',
      transform: `translateY(${translateY}px) rotate(${rotate}deg)`,
      transformOrigin: 'bottom center',
    }
  }

  const happyLetters = "HAPPY".split("")
  const birthdayLetters = "BIRTHDAY".split("")

  return (
    <div className="cake-page">
      <div className="cake-wrapper" onClick={handleClick} title="Klik untuk tiup lilin!">
        
        {/* Layer 1 & 2: Candles on top of HAPPY letters */}
        <div className="cake-layer layer-happy">
          {happyLetters.map((char, i) => {
            const center = (happyLetters.length - 1) / 2
            const x = (i - center) / center
            const rotate = -12 * x // rotation angle of this letter column
            const itemStyle = getCurveStyle(i, happyLetters.length, 0, 18, 12)

            return (
              <div key={i} className="cake-column" style={itemStyle}>
                <Candle
                  color={CANDLE_COLORS[i % CANDLE_COLORS.length]}
                  isOut={candlesOut}
                  rotateOffset={rotate}
                />
                <span className="curved-letter glow-love">{char}</span>
              </div>
            )
          })}
        </div>

        {/* Layer 3: BIRTHDAY letters */}
        <div className="cake-layer layer-birthday">
          {birthdayLetters.map((char, i) => {
            const itemStyle = getCurveStyle(i, birthdayLetters.length, 0, 24, 15)
            return (
              <span key={i} className="curved-letter glow-love" style={itemStyle}>
                {char}
              </span>
            )
          })}
        </div>

        {/* Plate */}
        <div className="cake-plate" />

        <p className="cake-click-hint">✨ Klik untuk tiup lilin! ✨</p>
      </div>
    </div>
  )
})


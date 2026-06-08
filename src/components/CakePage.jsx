import { useState } from 'react'
import { CONFIG } from '../config'

const CANDLE_COLORS = ['#ff6b9d', '#ffd93d', '#6bcb77', '#4d96ff', '#ff6b6b', '#c77dff', '#ff9f43', '#ff4d6d']
const SPRINKLE_COLORS = ['#ff4d6d', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff', '#ff9f43']

function Candle({ color, isOut, index }) {
  return (
    <div className="candle">
      <div className={`flame ${isOut ? 'out' : ''}`} />
      <div
        className="candle-body"
        style={{
          background: `linear-gradient(to right, ${color}cc, ${color}, ${color}cc)`,
          boxShadow: isOut ? 'none' : `0 0 8px ${color}66`,
        }}
      />
    </div>
  )
}

export default function CakePage({ onCakeClick }) {
  const [candlesOut, setCandlesOut] = useState(false)

  const numCandles = 5

  const handleClick = () => {
    if (!candlesOut) {
      setCandlesOut(true)
      setTimeout(() => {
        onCakeClick()
      }, 1200)
    }
  }

  const sprinkleData = Array.from({ length: 16 }, (_, i) => ({
    left: `${Math.random() * 90 + 5}%`,
    top: `${Math.random() * 80 + 10}%`,
    rot: `${Math.random() * 360}deg`,
    color: SPRINKLE_COLORS[i % SPRINKLE_COLORS.length],
    delay: `${Math.random() * 0.5}s`,
  }))

  return (
    <div className="cake-page">
      <div className="cake-wrapper" onClick={handleClick} title="Klik untuk tiup lilin!">
        {/* Candles */}
        <div className="candles-row">
          {Array.from({ length: numCandles }, (_, i) => (
            <Candle
              key={i}
              index={i}
              color={CANDLE_COLORS[i % CANDLE_COLORS.length]}
              isOut={candlesOut}
            />
          ))}
        </div>

        {/* Tier 1: HAPPY */}
        <div className="cake-tier tier-happy">
          HAPPY
          <div className="cake-sprinkles">
            {sprinkleData.map((s, i) => (
              <div
                key={i}
                className="sprinkle"
                style={{
                  left: s.left,
                  top: s.top,
                  '--rot': s.rot,
                  background: s.color,
                  animationDelay: s.delay,
                }}
              />
            ))}
          </div>
        </div>

        {/* Tier 2: BIRTHDAY */}
        <div className="cake-tier tier-birthday">
          BIRTHDAY
          <div className="cake-sprinkles">
            {sprinkleData.map((s, i) => (
              <div
                key={i}
                className="sprinkle"
                style={{
                  left: s.left,
                  top: s.top,
                  '--rot': s.rot,
                  background: s.color,
                  animationDelay: s.delay,
                }}
              />
            ))}
          </div>
        </div>

        {/* Plate */}
        <div className="cake-plate" />

        <p className="cake-click-hint">✨ Klik untuk tiup lilin! ✨</p>
      </div>
    </div>
  )
}

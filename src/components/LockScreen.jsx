import { useState, useCallback } from 'react'
import { CONFIG } from '../config'

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['C', '0', '⌫'],
]

const FLAT_KEYS = KEYS.flat()

export default function LockScreen({ onUnlock }) {
  const [input, setInput] = useState('')
  const [status, setStatus] = useState('idle') // idle | error | success
  const [statusMsg, setStatusMsg] = useState('')

  const handleKey = useCallback((key) => {
    if (status === 'success') return

    if (key === '⌫') {
      setInput(prev => prev.slice(0, -1))
      setStatus('idle')
      setStatusMsg('')
      return
    }

    if (key === 'C') {
      setInput('')
      setStatus('idle')
      setStatusMsg('')
      return
    }

    if (input.length >= 4) return

    const newInput = input + key

    if (newInput.length === 4) {
      if (newInput === CONFIG.PASSCODE) {
        setInput(newInput)
        setStatus('success')
        setStatusMsg('Selamat Datang Bebyy... 💕')
        setTimeout(() => onUnlock(), 1800)
      } else {
        setInput(newInput)
        setStatus('error')
        setStatusMsg('Password Salah! ❌')
        setTimeout(() => {
          setInput('')
          setStatus('idle')
          setStatusMsg('')
        }, 1200)
      }
    } else {
      setInput(newInput)
    }
  }, [input, status, onUnlock])

  return (
    <div className="lock-screen">
      {/* Heart lock icon */}
      <div className="heart-lock-wrapper">
        <span className="heart-lock">💗</span>
      </div>

      <p className="lock-title">Hint: Tanggal Lahir Cowok Kamu</p>

      {/* Passcode boxes */}
      <div className={`passcode-display ${status === 'error' ? 'shake' : ''}`}>
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            className={`passcode-box ${i < input.length ? 'filled' : ''} ${status === 'error' ? 'error' : ''} ${status === 'success' ? 'success' : ''}`}
          >
            {i < input.length && <span className="passcode-dot" />}
          </div>
        ))}
      </div>

      {/* Status message */}
      <div className={`status-message ${status !== 'idle' ? status : ''}`}>
        {statusMsg}
      </div>

      {/* Keypad */}
      <div className="keypad">
        {FLAT_KEYS.map((key) => (
          <button
            key={key}
            className={`key-btn ${key === '⌫' ? 'delete' : ''} ${key === 'C' ? 'clear' : ''}`}
            onClick={() => handleKey(key)}
            aria-label={key === '⌫' ? 'Hapus' : key === 'C' ? 'Clear' : key}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { CONFIG } from '../config'

// Heart shape positions (normalized -1..1, then scaled)
function getHeartPoints(n) {
  const points = []
  // for (let i = 0; i < n; i++) {
  for (let i = 0; i < n * 1.2; i++) {
    const t = (i / n) * 2 * Math.PI
    const x = 16 * Math.pow(Math.sin(t), 3)
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
    points.push({ x, y })
  }
  return points
}

export default function FireworksPage({ onComplete }) {
  const canvasRef = useRef(null)
  const [showHeart, setShowHeart] = useState(false)
  const [animDone, setAnimDone] = useState(false)
  const photos = CONFIG.FIREWORKS_PHOTOS

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animId
    const fireworks = []
    const particles = []

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // Firework class
    class Firework {
      constructor(delay) {
        this.x = Math.random() * canvas.width
        this.y = canvas.height
        this.targetY = canvas.height * (0.2 + Math.random() * 0.3)
        this.speed = 3 + Math.random() * 9
        this.color = `hsl(${Math.random() * 60 + 330}, 100%, 70%)`
        this.trail = []
        this.exploded = false
        this.delay = delay
        this.age = 0
      }

      update() {
        this.age++
        if (this.age < this.delay) return false

        if (!this.exploded) {
          this.trail.push({ x: this.x, y: this.y, alpha: 1 })
          if (this.trail.length > 12) this.trail.shift()

          const dy = this.targetY - this.y
          const dist = Math.abs(dy)
          if (dist < this.speed) {
            this.explode()
            return true
          }
          this.y -= this.speed
        }
        return false
      }

      explode() {
        this.exploded = true
        const isMobile = window.innerWidth < 768

        const count = isMobile
          ? 50 + Math.floor(Math.random() * 30)
          : 100 + Math.floor(Math.random() * 80)
        // const count = Math.random() < 0.3
        //   ? 180
        //   : 80 + Math.floor(Math.random() * 40)
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2
          const speed = Math.random() * 5 + 2
          particles.push({
            x: this.x, y: this.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            color: this.color,
            size: Math.random() * 3 + 1,
          })
        }
      }

      draw() {
        if (this.age < this.delay || this.exploded) return
        this.trail.forEach((t, i) => {
          const alpha = (i / this.trail.length) * 0.8
          ctx.save()
          ctx.globalAlpha = alpha
          ctx.fillStyle = this.color
          ctx.beginPath()
          ctx.arc(t.x, t.y, 3, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        })
      }
    }

    // Launch fireworks in waves
    const delays = []

    // for (let i = 0; i < 20; i++) {
    //   delays.push(i * 15)
    // }

    // delays.forEach(d => fireworks.push(new Firework(d)))

    const isMobile = window.innerWidth < 768

    const totalFireworks = isMobile ? 15 : 30

    for (let i = 0; i < totalFireworks; i++) {
      fireworks.push(new Firework(i * 10))
    }

    let allExploded = false
    let showHeartTimer = null

    function animate() {
      ctx.fillStyle = 'rgba(26, 5, 18, 0.18)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Update & draw fireworks
      let activeCount = 0
      fireworks.forEach(fw => {
        const exploded = fw.update()
        fw.draw()
        if (!fw.exploded) activeCount++
      })

      // Update & draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.12
        p.vx *= 0.98
        p.alpha -= 0.018

        if (p.alpha <= 0) { particles.splice(i, 1); continue }

        ctx.save()
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // When all fireworks exploded and particles fading
      if (!allExploded && activeCount === 0 && fireworks.every(f => f.exploded)) {
        allExploded = true
        showHeartTimer = setTimeout(() => {
          setShowHeart(true)
          setTimeout(() => setAnimDone(true), 3500)
        }, 800)
      }

      animId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animId)
      clearTimeout(showHeartTimer)
      window.removeEventListener('resize', resize)
    }
  }, [])

  // When anim done, wait a bit then call onComplete
  useEffect(() => {
    if (animDone) {
      const t = setTimeout(onComplete, 1500)
      return () => clearTimeout(t)
    }
  }, [animDone, onComplete])

  const heartPoints = getHeartPoints(photos.length)
  // const scale = Math.min(window.innerWidth, window.innerHeight) * 0.02
  const screenWidth = window.innerWidth

  const scale =
    screenWidth < 768
      ? 0.019 * Math.min(window.innerWidth, window.innerHeight)
      : screenWidth < 1024
        ? 0.01 * Math.min(window.innerWidth, window.innerHeight)
        : 0.01 * Math.min(window.innerWidth, window.innerHeight)
  const cx = 50, cy = 50 // percent


  return (
    <div className="fireworks-page">
      <canvas
        ref={canvasRef}
        className={`fireworks-canvas ${showHeart ? 'hide-fireworks' : ''}`}
      />

      <div className={`love-heart-display ${showHeart ? 'visible' : ''}`}>
        <div className="heart-photo-container">
          {showHeart && photos.map((src, i) => {
            const pt = heartPoints[i]
            // const size = 36 + (i % 3) * 8
            const size =
              photos.length > 40
                ? 24
                : photos.length > 25
                  ? 30
                  : 40
            return (
              <div
                key={i}
                className="heart-photo-circle"
                style={{
                  width: size,
                  height: size,
                  left: `calc(50% + ${pt.x * scale * 1.3}px - ${size / 2}px)`,
                  top: `calc(50% + ${pt.y * scale * 1.4}px - ${size / 2}px)`,
                  '--delay': `${i * 0.08}s`,
                }}
              >
                <img src={src} alt="" loading='lazy' />
              </div>
            )
          })}

          <div className="heart-center-text">
            <p className="for-text">For :</p>
            <p className="name-text">{CONFIG.TO_NAME}</p>
            <p className="for-text" style={{ marginTop: '0.25rem' }}>From :</p>
            <p className="name-text">{CONFIG.FROM_NAME}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

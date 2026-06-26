import { useEffect, useRef } from 'react'

export default function HeartCanvas({ visible = true }) {
  const canvasRef = useRef(null)
  const stateRef = useRef({
    animId: null,
    particles: [],
    running: false,
  })

  // Store visible in a ref so the animation loop can read it without re-creating
  const visibleRef = useRef(visible)
  visibleRef.current = visible

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const state = stateRef.current

    const isMobile = window.innerWidth < 768
    const maxParticles = isMobile ? 18 : 75

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    function drawHeart(size) {
      ctx.beginPath()
      ctx.moveTo(0, -size * 0.3)
      ctx.bezierCurveTo(size * 0.5, -size, size, -size * 0.3, 0, size * 0.5)
      ctx.bezierCurveTo(-size, -size * 0.3, -size * 0.5, -size, 0, -size * 0.3)
      ctx.fill()
    }

    function initParticle(p = {}) {
      const size = Math.random() * 14 + 5
      p.size = size
      p.x = Math.random() * canvas.width
      p.y = canvas.height + size * 2
      p.speed = Math.random() * 1.5 + 0.5
      p.opacity = Math.random() * 0.5 + 0.2
      p.sway = Math.random() * Math.PI * 2
      p.swaySpeed = Math.random() * 0.02 + 0.005
      p.swayAmp = Math.random() * 40 + 15
      p.rotation = Math.random() * Math.PI * 2
      p.rotSpeed = (Math.random() - 0.5) * 0.03
      p.hue = Math.random() > 0.5 ? 345 : 355
      p.sat = Math.floor(Math.random() * 30 + 70)
      return p
    }

    // CRITICAL FIX: resize FIRST so canvas.width/height have real values
    // before any particle positions are calculated
    resize()

    // Now spawn particles — canvas dimensions are valid
    state.particles.length = 0
    for (let i = 0; i < maxParticles; i++) {
      const p = initParticle()
      p.y = Math.random() * canvas.height
      state.particles.push(p)
    }

    function animate() {
      // If not visible, clear canvas and keep polling at low rate
      if (!visibleRef.current) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        state.animId = requestAnimationFrame(animate)
        return
      }

      if (document.hidden) {
        state.animId = requestAnimationFrame(animate)
        return
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const particles = state.particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.y -= p.speed
        p.sway += p.swaySpeed
        p.rotation += p.rotSpeed

        if (p.y < -p.size * 4) {
          initParticle(p)
        }

        const swayX = Math.sin(p.sway) * p.swayAmp * 0.05

        ctx.save()
        ctx.translate(p.x + swayX, p.y)
        ctx.rotate(p.rotation)
        ctx.globalAlpha = p.opacity
        ctx.fillStyle = `hsl(${p.hue}, ${p.sat}%, 65%)`
        drawHeart(p.size)
        ctx.restore()
      }

      state.animId = requestAnimationFrame(animate)
    }

    state.running = true
    animate()
    window.addEventListener('resize', resize)

    return () => {
      state.running = false
      if (state.animId) {
        cancelAnimationFrame(state.animId)
        state.animId = null
      }
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="heart-canvas" />
}

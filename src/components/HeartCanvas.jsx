import { useEffect, useRef } from 'react'

export default function HeartCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animationId
    let particles = []

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    function heartPath(ctx, x, y, size) {
      ctx.save()
      ctx.translate(x, y)
      ctx.beginPath()
      ctx.moveTo(0, -size * 0.3)
      ctx.bezierCurveTo(size * 0.5, -size, size, -size * 0.3, 0, size * 0.5)
      ctx.bezierCurveTo(-size, -size * 0.3, -size * 0.5, -size, 0, -size * 0.3)
      ctx.restore()
    }

    function createParticle() {
      const size = Math.random() * 14 + 5
      return {
        x: Math.random() * canvas.width,
        y: canvas.height + size * 2,
        size,
        speed: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.5 + 0.2,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.02 + 0.005,
        swayAmp: Math.random() * 40 + 15,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        hue: Math.random() > 0.5 ? 345 : 355,
        sat: Math.floor(Math.random() * 30 + 70),
      }
    }

    // Spawn particles spread across full height initially
    for (let i = 0; i < 60; i++) {
      const p = createParticle()
      p.y = Math.random() * canvas.height
      particles.push(p)
    }

    function animate() {
      if (document.hidden) {
        animationId = requestAnimationFrame(animate)
        return
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Spawn new
      if (particles.length < 80) particles.push(createParticle())

      particles = particles.filter(p => p.y > -p.size * 4)

      particles.forEach(p => {
        p.y -= p.speed
        p.sway += p.swaySpeed
        p.rotation += p.rotSpeed
        const swayX = Math.sin(p.sway) * p.swayAmp * 0.05

        ctx.save()
        ctx.translate(p.x + swayX, p.y)
        ctx.rotate(p.rotation)
        ctx.globalAlpha = p.opacity

        heartPath(ctx, 0, 0, p.size)
        ctx.fillStyle = `hsl(${p.hue}, ${p.sat}%, 65%)`
        ctx.fill()

        ctx.restore()
      })

      animationId = requestAnimationFrame(animate)
    }

    resize()
    animate()
    window.addEventListener('resize', resize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="heart-canvas" />
}

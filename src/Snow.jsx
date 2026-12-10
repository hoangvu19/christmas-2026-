import { useEffect, useRef } from 'react'

export function Snow({ active }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) return

    let width, height, flakes, frame, previous
    function resize() {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const scale = Math.min(window.devicePixelRatio, 1.5)
      canvas.width = width * scale
      canvas.height = height * scale
      context.setTransform(scale, 0, 0, scale, 0, 0)
      const count = width < 600 ? 160 : 340
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 0.5 + Math.random() ** 2 * 3.4,
        speed: 10 + Math.random() * 48,
        opacity: 0.22 + Math.random() * 0.68,
        sway: Math.random() * 12,
      }))
    }

    function draw(now) {
      const delta = Math.min((now - (previous ?? now)) / 1000, 0.05)
      previous = now
      context.clearRect(0, 0, width, height)
      for (const flake of flakes) {
        flake.x += Math.sin(now * 0.00075 + flake.sway) * delta * 14
        flake.y += flake.speed * delta
        if (flake.y > height + 5) flake.y = -5
        if (flake.x > width + 5) flake.x = -5
        if (flake.x < -5) flake.x = width + 5
        context.fillStyle = `rgba(226, 246, 240, ${flake.opacity})`
        context.beginPath()
        context.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2)
        context.fill()
      }
      frame = requestAnimationFrame(draw)
    }

    resize()
    frame = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      context.clearRect(0, 0, width, height)
    }
  }, [active])

  return <canvas ref={canvasRef} className="snow" aria-hidden="true" />
}

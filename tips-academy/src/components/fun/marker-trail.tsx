"use client"

import { useEffect, useRef } from "react"

import { gsap, hasFinePointer, prefersReducedMotion } from "@/lib/gsap"

type Point = { x: number; y: number; t: number; chalk: boolean }

const LIFE = 600 // ms que tarda la tinta en «secarse»
const SKIP = "a, button, input, textarea, select, label, summary, [role='button'], [data-no-trail]"

/**
 * El ratón es un rotulador: al moverlo por la pizarra blanca deja un trazo azul que se borra solo,
 * y sobre la pizarra verde se convierte en tiza. Solo con ratón y sin «movimiento reducido».
 * Rendimiento: un único <canvas> fijo y el bucle de GSAP solo funciona mientras queda tinta.
 */
export function MarkerTrail() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (prefersReducedMotion() || !hasFinePointer()) return
    const canvas = ref.current!
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    let pts: Point[] = []
    let running = false

    const draw = () => {
      const now = performance.now()
      pts = pts.filter((p) => now - p.t < LIFE)
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1]
        const b = pts[i]
        if (b.t - a.t > 90) continue // se levantó el rotulador
        const life = 1 - (now - b.t) / LIFE
        ctx.strokeStyle = b.chalk ? `rgba(244, 241, 230, ${life * 0.75})` : `rgba(31, 111, 235, ${life * 0.8})`
        ctx.lineWidth = b.chalk ? 2 + life * 4 : 1 + life * 3
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
      if (!pts.length) {
        gsap.ticker.remove(draw)
        running = false
      }
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const target = e.target as Element | null
      if (!target?.closest || target.closest(SKIP)) return
      if (!target.closest(".whiteboard, .chalkboard")) return
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now(), chalk: !!target.closest(".chalkboard") })
      if (!running) {
        running = true
        gsap.ticker.add(draw)
      }
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("resize", resize)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("resize", resize)
      gsap.ticker.remove(draw)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[35] h-full w-full" />
}

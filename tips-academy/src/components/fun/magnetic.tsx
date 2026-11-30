"use client"

import { useRef } from "react"

import { gsap, hasFinePointer, prefersReducedMotion, useGSAP } from "@/lib/gsap"
import { cn } from "@/lib/utils"

/**
 * Botón «imán»: cuando el ratón se acerca, el botón se deja atraer hacia él y, al alejarse,
 * vuelve a su sitio con un rebote de goma. Envuelve al botón (no toca sus estilos ni su transición).
 */
export function Magnetic({ children, strength = 0.35, className }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion() || !hasFinePointer()) return
      const el = ref.current!
      const RADIUS = 90 // px alrededor del botón donde ya «tira»
      let attracted = false

      const onMove = (e: PointerEvent) => {
        // Posición sin el desplazamiento que ya le hemos dado (para que no «persiga» al ratón).
        const r = el.getBoundingClientRect()
        const cx = r.left + r.width / 2 - Number(gsap.getProperty(el, "x"))
        const cy = r.top + r.height / 2 - Number(gsap.getProperty(el, "y"))
        const dx = e.clientX - cx
        const dy = e.clientY - cy
        const near = Math.abs(dx) < r.width / 2 + RADIUS && Math.abs(dy) < r.height / 2 + RADIUS
        if (near) {
          attracted = true
          gsap.to(el, { x: dx * strength, y: dy * strength, duration: 0.45, ease: "power3.out", overwrite: "auto" })
        } else if (attracted) {
          attracted = false
          gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)", overwrite: "auto" })
        }
      }
      window.addEventListener("pointermove", onMove, { passive: true })
      return () => window.removeEventListener("pointermove", onMove)
    },
    { scope: ref }
  )

  return (
    <span ref={ref} className={cn("inline-flex will-change-transform", className)}>
      {children}
    </span>
  )
}

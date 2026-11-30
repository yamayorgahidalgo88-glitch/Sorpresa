"use client"

import { useRef } from "react"

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap"

/**
 * Barra de progreso de lectura dibujada por un lápiz: al hacer scroll, el lápiz recorre la parte de arriba
 * de la pantalla trazando una línea de rotulador. Se inclina según la velocidad del scroll, como si
 * escribiera deprisa, y al llegar al final hace un pequeño garabato de «¡hecho!».
 */
export function ScrollPencil() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const line = root.current!.querySelector<HTMLElement>(".sp-line")!
      const pencil = root.current!.querySelector<HTMLElement>(".sp-pencil")!
      const setLine = gsap.quickSetter(line, "scaleX")
      const setX = gsap.quickSetter(pencil, "x", "px")
      const tilt = gsap.quickTo(pencil, "rotation", { duration: 0.35, ease: "power3.out" })
      let done = false

      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate(self) {
          const p = self.progress
          setLine(p)
          setX(p * window.innerWidth)
          tilt(gsap.utils.clamp(-28, 28, self.getVelocity() / 90))
          gsap.set(pencil, { autoAlpha: p > 0.003 ? 1 : 0 })
          // Al terminar la página: el lápiz hace un garabato de celebración.
          if (p > 0.995 && !done) {
            done = true
            gsap.fromTo(pencil, { y: 0 }, { y: 6, duration: 0.08, repeat: 5, yoyo: true, ease: "sine.inOut" })
          } else if (p < 0.97) done = false
        },
      })
      return () => st.kill()
    },
    { scope: root }
  )

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-2">
      <div className="sp-line absolute top-0 left-0 h-[3px] w-full origin-left scale-x-0 rounded-r-full bg-gradient-to-r from-sky via-marker-blue to-marker-red" />
      {/* Lápiz horizontal con la punta a la derecha, apoyada al final de la línea */}
      <div className="sp-pencil absolute top-[-5px] left-[-46px] h-3 w-12 origin-right opacity-0">
        <svg viewBox="0 0 48 12" className="size-full drop-shadow-[0_2px_2px_rgb(0_0_0/0.25)]">
          <rect x="0" y="2" width="6" height="8" rx="2" fill="#ff8fa3" />
          <rect x="6" y="2" width="4" height="8" fill="#b9b9b9" />
          <rect x="10" y="2" width="28" height="8" fill="#ffd02f" />
          <rect x="10" y="5.2" width="28" height="1.6" fill="#f5b800" />
          <path d="M38 2 L48 6 L38 10 Z" fill="#f2c79b" />
          <path d="M44.5 4.6 L48 6 L44.5 7.4 Z" fill="#2b2b2b" />
        </svg>
      </div>
    </div>
  )
}

"use client"

import { useRef } from "react"

import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap"
import { whenInView } from "@/lib/in-view"

/** Restos de la clase anterior que quedan en la pizarra (posiciones en %). */
const GHOSTS = [
  { text: "2 + 2 = 5 ✗", left: 6, top: 8, r: -6 },
  { text: "E = mc²", left: 62, top: 14, r: 4 },
  { text: "x² − 4 = 0", left: 30, top: 46, r: -3 },
  { text: "¿sujeto o predicado?", left: 52, top: 70, r: 5 },
  { text: "H₂O ✓", left: 8, top: 78, r: -2 },
]

/** Recorrido en zigzag del borrador (en % del tamaño de la pizarra). */
const PATH = [
  { l: -14, t: 6 },
  { l: 86, t: 14 },
  { l: 2, t: 32 },
  { l: 90, t: 46 },
  { l: 4, t: 62 },
  { l: 90, t: 76 },
  { l: 112, t: 88 },
]
const STEP = 0.34 // segundos por tramo

/** Puntos intermedios del recorrido donde salta polvo de tiza. */
const DUST = PATH.slice(0, -1).flatMap((a, i) => {
  const b = PATH[i + 1]
  return [0.25, 0.6, 0.9].map((k) => ({ l: a.l + (b.l - a.l) * k, t: a.t + (b.t - a.t) * k, at: (i + k) * STEP }))
}).filter((d) => d.l > 0 && d.l < 100)

/**
 * Al llegar a la pizarra, un borrador pasa en zigzag soltando polvo de tiza y se lleva los restos
 * de «la clase anterior»; después la tiza escribe el contenido nuevo (ChalkWrite).
 * Con «movimiento reducido» o sin JS no se ve nada de esto.
 */
export function EraserSweep() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const el = root.current!
      const eraser = el.querySelector<HTMLElement>(".eraser")!
      const ghosts = gsap.utils.toArray<HTMLElement>(".eraser-ghost", el)
      const dust = gsap.utils.toArray<HTMLElement>(".eraser-dust", el)

      gsap.set(ghosts, { autoAlpha: 0.32 })
      gsap.set(eraser, { left: `${PATH[0].l}%`, top: `${PATH[0].t}%`, autoAlpha: 0 })
      gsap.set(dust, { autoAlpha: 0 })

      const play = () => {
        const tl = gsap.timeline()
        tl.set(eraser, { autoAlpha: 1 })
        PATH.slice(1).forEach((p, i) => {
          tl.to(eraser, { left: `${p.l}%`, top: `${p.t}%`, rotation: i % 2 ? -10 : 10, duration: STEP, ease: "sine.inOut" }, i * STEP)
        })
        tl.set(eraser, { autoAlpha: 0 })

        // Cada resto se borra cuando el borrador pasa por su altura.
        ghosts.forEach((g, i) => {
          const at = (GHOSTS[i].top / 100) * (PATH.length - 1) * STEP * 0.95
          tl.to(g, { autoAlpha: 0, filter: "blur(4px)", scaleX: 1.15, duration: 0.35, ease: "power1.in" }, at)
        })
        dust.forEach((d, i) => {
          tl.fromTo(
            d,
            { autoAlpha: 0.75, scale: 0.4, x: 0, y: 0 },
            { autoAlpha: 0, scale: 2, x: gsap.utils.random(-14, 14), y: gsap.utils.random(-26, -8), duration: 1, ease: "power2.out" },
            DUST[i].at
          )
        })
      }
      return whenInView(el, play, "0px 0px -8% 0px")
    },
    { scope: root }
  )

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
      {GHOSTS.map((g) => (
        <span
          key={g.text}
          className="eraser-ghost chalk-text invisible absolute font-hand text-2xl whitespace-nowrap opacity-0 sm:text-3xl"
          style={{ left: `${g.left}%`, top: `${g.top}%`, rotate: `${g.r}deg` }}
        >
          {g.text}
        </span>
      ))}
      {DUST.map((d, i) => (
        <span
          key={i}
          className="eraser-dust invisible absolute size-6 rounded-full bg-[radial-gradient(circle,rgb(244_241_230/0.8),transparent_70%)] opacity-0"
          style={{ left: `${d.l}%`, top: `${d.t}%` }}
        />
      ))}
      {/* Borrador de pizarra: mango de madera y fieltro */}
      <span className="eraser invisible absolute -mt-4 -ml-10 block h-8 w-20 opacity-0 drop-shadow-[0_8px_8px_rgb(0_0_0/0.4)]">
        <span className="absolute inset-x-0 top-0 h-5 rounded-t-md bg-[#b07a45] bg-[repeating-linear-gradient(90deg,rgb(0_0_0/0.08)_0_2px,transparent_2px_7px)]" />
        <span className="absolute inset-x-0 bottom-0 h-3 rounded-b-sm bg-[#3a3a3a] shadow-[inset_0_-3px_0_#d8d2c4]" />
      </span>
    </div>
  )
}

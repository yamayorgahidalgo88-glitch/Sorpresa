"use client"

import { useEffect, useRef } from "react"

import { gsap, prefersReducedMotion } from "@/lib/gsap"

const NOTE_COLORS = ["#fff1a8", "#ffd8f4", "#c3faf5", "#ffe0bd", "#d6ecff", "#d2f6dc", "#ffc6c6"]
const WORDS = ["¡10!", "TIPS", "✓", "A+", "π", "EvAU", "¡Bien!", "x²", "ABC", "★"]
const MESSAGES = [
  "¡Has encontrado el TIP secreto!",
  "Estudiar también puede ser divertido 🤓",
  "Matrícula de honor en curiosidad ⭐",
]

/**
 * Huevo de Pascua: escribe «tips» en cualquier parte de la web (o pulsa 3 veces seguidas la nube del logo)
 * y estalla una lluvia de post-its, aviones y bolas de papel con física real (GSAP Physics2DPlugin),
 * mientras aparece un mensaje escrito en tiza.
 */
export function SecretTips() {
  const layer = useRef<HTMLDivElement>(null)
  const toast = useRef<HTMLDivElement>(null)
  const toastText = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    let typed = ""
    let clicks: number[] = []
    let busy = false
    let round = 0

    const fire = () => {
      if (busy) return
      busy = true
      const msg = MESSAGES[round++ % MESSAGES.length]
      if (toastText.current) toastText.current.textContent = msg
      showToast(toast.current!)
      if (prefersReducedMotion()) {
        gsap.delayedCall(3, () => (busy = false))
        return
      }
      burst(layer.current!, () => (busy = false))
    }

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t?.closest?.("input, textarea, select, [contenteditable='true']")) return
      if (e.key.length !== 1) return
      typed = (typed + e.key.toLowerCase()).slice(-4)
      if (typed === "tips") {
        typed = ""
        fire()
      }
    }
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.("[data-tips-egg]")) return
      const now = Date.now()
      clicks = clicks.filter((c) => now - c < 1500)
      clicks.push(now)
      if (clicks.length >= 3) {
        clicks = []
        e.preventDefault()
        fire()
      }
    }

    window.addEventListener("keydown", onKey)
    document.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.removeEventListener("click", onClick, true)
    }
  }, [])

  return (
    <>
      <div ref={layer} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] overflow-hidden" />
      <div
        ref={toast}
        role="status"
        className="pointer-events-none invisible fixed top-1/2 left-1/2 z-[81] w-[min(90vw,30rem)] -translate-x-1/2 -translate-y-1/2 opacity-0"
      >
        <div className="rounded-[18px] bg-wood p-2.5 shadow-[0_30px_60px_-20px_rgb(12_31_51/0.7)]">
          <div className="chalkboard rounded-[10px] px-6 py-7 text-center">
            <p ref={toastText} className="chalk-text font-hand text-4xl leading-tight sm:text-5xl" />
            <p className="chalk-text mt-2 font-hand text-xl text-note-yellow">— El equipo de Tips</p>
          </div>
        </div>
      </div>
    </>
  )
}

function showToast(el: HTMLElement) {
  gsap
    .timeline()
    .fromTo(el, { autoAlpha: 0, scale: 0.4, rotation: -14 }, { autoAlpha: 1, scale: 1, rotation: -3, duration: 0.7, ease: "back.out(2)" })
    .to(el, { rotation: 2, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" })
    .to(el, { autoAlpha: 0, y: -40, scale: 0.9, duration: 0.45, ease: "power2.in" }, "+=1.6")
    .set(el, { y: 0 })
}

/** Lanza 42 objetos de papel desde abajo con física: velocidad, ángulo, gravedad y giro. */
function burst(layer: HTMLElement, onDone: () => void) {
  const W = window.innerWidth
  const H = window.innerHeight
  const items: HTMLElement[] = []

  for (let i = 0; i < 42; i++) {
    const kind = i % 3
    const el = document.createElement("div")
    el.style.position = "absolute"
    el.style.left = "0"
    el.style.top = "0"

    if (kind === 0) {
      // Post-it con una palabra a mano
      const color = NOTE_COLORS[i % NOTE_COLORS.length]
      el.style.cssText += `width:58px;height:58px;background:${color};border-radius:3px;box-shadow:0 8px 14px -8px rgba(12,31,51,.45);display:flex;align-items:center;justify-content:center;font:700 22px var(--font-hand);color:#1c1c1e;`
      el.textContent = WORDS[i % WORDS.length]
    } else if (kind === 1) {
      // Avión de papel
      el.style.cssText += "width:48px;height:30px;"
      el.innerHTML =
        '<svg viewBox="-24 -14 52 28" width="48" height="30"><path d="M-22 -10 L26 0 L-22 12 L-12 1Z" fill="#fff" stroke="#0c1f33" stroke-width="2" stroke-linejoin="round"/><path d="M-12 1 L26 0 L-8 8Z" fill="#d6ecff" stroke="#0c1f33" stroke-width="2" stroke-linejoin="round"/></svg>'
    } else {
      // Bola de papel arrugada
      el.style.cssText += "width:30px;height:30px;"
      el.innerHTML =
        '<svg viewBox="0 0 30 30" width="30" height="30"><path d="M15 2 L24 5 L28 14 L25 24 L15 28 L6 25 L2 15 L6 5Z" fill="#fffdf7" stroke="#9aa0ad" stroke-width="1.5"/><path d="M8 9 L14 13 L20 8 M10 20 L15 15 L22 19 M15 13 L15 15" fill="none" stroke="#c3c7d1" stroke-width="1.2"/></svg>'
    }
    layer.appendChild(el)
    items.push(el)
  }

  const tl = gsap.timeline({
    onComplete: () => {
      items.forEach((el) => el.remove())
      onDone()
    },
  })

  items.forEach((el, i) => {
    // Salen de abajo, repartidos por el ancho, hacia arriba y hacia el centro.
    const startX = gsap.utils.random(0.05, 0.95) * W
    const towardCenter = startX < W / 2 ? 1 : -1
    gsap.set(el, { x: startX, y: H + 40, rotation: gsap.utils.random(-40, 40), scale: gsap.utils.random(0.8, 1.25) })
    tl.to(
      el,
      {
        duration: gsap.utils.random(2.6, 3.4),
        physics2D: {
          velocity: gsap.utils.random(Math.min(1500, H * 1.35), Math.min(1900, H * 1.75)),
          angle: -90 + towardCenter * gsap.utils.random(5, 32),
          gravity: 1100,
        },
        rotation: `+=${gsap.utils.random(-540, 540)}`,
        ease: "none",
      },
      i * 0.025
    )
  })
}

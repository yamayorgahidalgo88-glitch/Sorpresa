"use client"

import { gsap } from "gsap"
import { Draggable } from "gsap/Draggable"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { InertiaPlugin } from "gsap/InertiaPlugin"
import { Physics2DPlugin } from "gsap/Physics2DPlugin"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"

// Todos los plugins de GSAP son gratuitos desde la versión 3.13.
gsap.registerPlugin(useGSAP, SplitText, DrawSVGPlugin, ScrollTrigger, Draggable, InertiaPlugin, Physics2DPlugin)

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Ratón o trackpad (no pantallas táctiles): para efectos que siguen al cursor. */
export const hasFinePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches

export { gsap, Draggable, ScrollTrigger, SplitText, useGSAP }

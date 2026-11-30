import type { Metadata, Viewport } from "next"
import { Caveat, Plus_Jakarta_Sans } from "next/font/google"

import { MarkerTrail } from "@/components/fun/marker-trail"
import { ScrollPencil } from "@/components/fun/scroll-pencil"
import { SecretTips } from "@/components/fun/secret-tips"
import { Providers } from "@/components/providers"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { WhatsAppChat } from "@/components/whatsapp-chat"
import { site } from "@/lib/site"
import { academyJsonLd, jsonLd } from "@/lib/structured-data"
import "./globals.css"

// Plus Jakarta Sans sustituye a Roobert PRO (Miro): geométrica y cercana.
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" })
// Caveat: la letra "a mano" de rotulador y tiza.
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand", display: "swap" })

const title = "Tips Academy · Academia en Alcorcón: clases de apoyo y particulares"
// Mientras sea una propuesta, no se indexa (evita contenido duplicado con la web actual).
const indexable = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true"

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s | ${site.name}` },
  description: site.description,
  keywords: ["academia Alcorcón", "clases de apoyo Alcorcón", "academia de inglés Alcorcón", "Selectividad EvAU Alcorcón", "clases particulares Alcorcón"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "es_ES", url: "/", siteName: site.name, title, description: site.description },
  twitter: { card: "summary_large_image", title, description: site.description },
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = { themeColor: "#36a9e1", width: "device-width", initialScale: 1 }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${sans.variable} ${hand.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Marca que hay JS: las escrituras "al entrar en pantalla" esperan a ser visibles */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#contenido"
          className="sr-only z-[60] rounded-full bg-navy px-5 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Saltar al contenido
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(academyJsonLd())} />
        <Providers>
          <SiteHeader />
          <main id="contenido" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <WhatsAppChat />
          <ScrollPencil />
          <MarkerTrail />
          <SecretTips />
        </Providers>
      </body>
    </html>
  )
}

"use client"

import Script from "next/script"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { PROD_HOSTS } from "@/lib/site"

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-PZQ8TN5S0Y"
const DOWNLOAD_HOST = "pub-dc249db286af4c1991fedf690157891d.r2.dev"

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    dataLayer?: unknown[]
  }
}

function getAnalyticsPageUrl() {
  const pageUrl = new URL(window.location.pathname, window.location.origin)
  const search = new URLSearchParams(window.location.search)
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_id", "utm_term", "utm_content"]) {
    const value = search.get(key)
    if (value) pageUrl.searchParams.set(key, value)
  }
  return pageUrl.href
}

function GaRouteTracker() {
  const pathname = usePathname()
  const lastPath = useRef<string | null>(null)

  useEffect(() => {
    if (!pathname || lastPath.current === pathname || typeof window.gtag !== "function") return
    lastPath.current = pathname
    const pageUrl = getAnalyticsPageUrl()
    window.gtag("set", { page_location: pageUrl })
    window.gtag("event", "page_view", {
      page_path: pathname,
      page_location: pageUrl,
      page_title: document.title,
    })
  }, [pathname])

  return null
}

export function GoogleAnalytics() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (!/^G-[A-Z0-9]+$/.test(GA_ID) || !PROD_HOSTS.includes(window.location.hostname)) return

    if (typeof window.gtag !== "function") {
      window.dataLayer = window.dataLayer || []
      window.gtag = function () { window.dataLayer!.push(arguments) }
      window.gtag("set", { page_location: getAnalyticsPageUrl() })
      window.gtag("js", new Date())
      window.gtag("config", GA_ID, { send_page_view: false })
    }
    setEnabled(true)

    const trackDownload = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null
      if (!(anchor instanceof HTMLAnchorElement)) return
      const destination = new URL(anchor.href)
      if (destination.hostname !== DOWNLOAD_HOST || !destination.pathname.endsWith(".dmg")) return
      window.gtag?.("event", "download_click", {
        file_name: destination.pathname.split("/").pop(),
        platform: destination.pathname.endsWith("-arm64.dmg") ? "macos_arm64" : "macos_x64",
        page_path: window.location.pathname,
        page_location: getAnalyticsPageUrl(),
      })
    }
    document.addEventListener("click", trackDownload)
    return () => document.removeEventListener("click", trackDownload)
  }, [])

  if (!enabled) return null

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <GaRouteTracker />
    </>
  )
}

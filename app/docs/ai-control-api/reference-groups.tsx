"use client"

import { useEffect } from "react"

const GROUP_SELECTOR = "details[data-reference-group]"

function openGroupOf(hash: string) {
  const id = decodeURIComponent(hash.replace(/^#/, ""))
  if (!id) return
  const group = document.getElementById(id)?.closest<HTMLDetailsElement>(GROUP_SELECTOR)
  if (group) group.open = true
}

/** Opens the folded reference group a link points at — on arrival and on every in-page link, the same one twice included. */
export function OpenLinkedGroup() {
  useEffect(() => {
    const onHashChange = () => openGroupOf(window.location.hash)
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null
      if (link) openGroupOf(link.getAttribute("href") ?? "")
    }
    onHashChange()
    window.addEventListener("hashchange", onHashChange)
    document.addEventListener("click", onClick)
    return () => {
      window.removeEventListener("hashchange", onHashChange)
      document.removeEventListener("click", onClick)
    }
  }, [])
  return null
}

export function OpenAllGroupsButton() {
  const setAll = (open: boolean) =>
    document.querySelectorAll<HTMLDetailsElement>(GROUP_SELECTOR).forEach((group) => {
      group.open = open
    })
  return (
    <div data-copy-ignore="" className="flex gap-2">
      {[
        { label: "Open all", open: true },
        { label: "Close all", open: false },
      ].map(({ label, open }) => (
        <button
          key={label}
          type="button"
          onClick={() => setAll(open)}
          className="rounded-md border border-[rgba(55,50,47,0.15)] bg-white px-2.5 py-1 text-xs font-medium font-sans text-[#605A57] hover:text-[#37322F] hover:border-[rgba(55,50,47,0.3)] transition-colors"
        >
          {label}
        </button>
      ))}
    </div>
  )
}

"use client"

import { useEffect, useRef, useState } from "react"
import { List, X } from "lucide-react"
import styles from "./release-contents.module.css"

export interface ContentsGroup {
  label: string
  items: { id: string; label: string }[]
}

// A heading above this line, counted from the top of the window, is being read. A little below where a link puts it (scroll-mt-28).
const READING_LINE_PX = 140

// More than one at a time: Improvements and Fixes stand side by side on a wide screen.
function findCurrentIds(ids: string[]): string[] {
  const places = ids.flatMap((id) => {
    const element = document.getElementById(id)
    return element ? [{ id, top: Math.round(element.getBoundingClientRect().top) }] : []
  })
  const isPageEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  const current = isPageEnd ? places.at(-1) : places.findLast((place) => place.top <= READING_LINE_PX)
  return places.filter((place) => place.top === current?.top).map((place) => place.id)
}

function useCurrentIds(groups: ContentsGroup[]) {
  const [currentIds, setCurrentIds] = useState<string[]>([])

  useEffect(() => {
    const ids = groups.flatMap((group) => group.items.map((item) => item.id))
    let frame = 0
    const update = () => {
      frame = 0
      const next = findCurrentIds(ids)
      setCurrentIds((previous) => (previous.join() === next.join() ? previous : next))
    }
    const handleMove = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", handleMove, { passive: true })
    window.addEventListener("resize", handleMove)
    return () => {
      window.removeEventListener("scroll", handleMove)
      window.removeEventListener("resize", handleMove)
      cancelAnimationFrame(frame)
    }
  }, [groups])

  return currentIds
}

interface ContentsListProps {
  groups: ContentsGroup[]
  currentIds: string[]
  onPick?: () => void
}

function ContentsList({ groups, currentIds, onPick }: ContentsListProps) {
  return (
    <>
      {groups.map((group) => (
        <div key={group.label} className={styles.group}>
          <p>{group.label}</p>
          <ul>
            {group.items.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} aria-current={currentIds.includes(item.id) ? "location" : undefined} onClick={onPick}>{item.label}</a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  )
}

function ContentsDialog({ groups, currentIds, onClose }: ContentsListProps & { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const close = () => dialogRef.current?.close()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    dialog.addEventListener("close", onClose)
    return () => dialog.removeEventListener("close", onClose)
  }, [onClose])

  return (
    <dialog ref={dialogRef} aria-label="On this page" className={styles.dialog} onClick={(event) => event.target === event.currentTarget && close()}>
      <div className={styles.panel}>
        <div className={styles.bar}>
          <p>On this page</p>
          <button type="button" aria-label="Close" onClick={close}><X size={20} aria-hidden="true" /></button>
        </div>
        <nav aria-label="On this page">
          <ContentsList groups={groups} currentIds={currentIds} onPick={close} />
        </nav>
      </div>
    </dialog>
  )
}

export function ReleaseContents({ groups }: { groups: ContentsGroup[] }) {
  const currentIds = useCurrentIds(groups)
  const [isOpen, setIsOpen] = useState(false)
  const sideRef = useRef<HTMLElement>(null)

  // In a low window the list is longer than the screen. scrollIntoView could move the page too.
  useEffect(() => {
    const side = sideRef.current
    if (!side) return
    const frame = side.getBoundingClientRect()
    for (const current of side.querySelectorAll("[aria-current]")) {
      const item = current.getBoundingClientRect()
      if (item.top < frame.top) side.scrollTop -= frame.top - item.top
      if (item.bottom > frame.bottom) side.scrollTop += item.bottom - frame.bottom
    }
  }, [currentIds])

  return (
    <>
      <nav ref={sideRef} aria-label="On this page" className={styles.side}>
        <ContentsList groups={groups} currentIds={currentIds} />
      </nav>
      <button type="button" aria-haspopup="dialog" className={styles.opener} onClick={() => setIsOpen(true)}>
        <List size={16} aria-hidden="true" />
        On this page
      </button>
      {isOpen && <ContentsDialog groups={groups} currentIds={currentIds} onClose={() => setIsOpen(false)} />}
    </>
  )
}

"use client"

import { useEffect, useRef, type KeyboardEvent } from "react"
import { X } from "lucide-react"
import type { ScreenChange } from "@/lib/changelog-shots"
import styles from "./shot-dialog.module.css"

export type Side = "before" | "after"

// Pictures are taken at two device pixels per CSS pixel.
const CAPTURE_SCALE = 2

interface ShotDialogProps {
  change: ScreenChange
  version: string
  previousVersion: string
  side: Side
  onSideChange: (side: Side) => void
  onClose: () => void
}

export function ShotDialog({ change, version, previousVersion, side, onSideChange, onClose }: ShotDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pictureRef = useRef<HTMLDivElement>(null)
  const { before, after, part } = change

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    dialog.addEventListener("close", onClose)
    return () => dialog.removeEventListener("close", onClose)
  }, [onClose])

  // Where the window is larger than the screen, start at what changed.
  useEffect(() => {
    const frame = pictureRef.current
    const picture = frame?.querySelector<HTMLImageElement>("img:not([hidden])")
    if (!frame || !picture || !part) return
    frame.scrollTo((part.left / 100) * picture.offsetWidth, (part.top / 100) * picture.offsetHeight)
  }, [part])

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (!before || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return
    // With the focus on a picture wider than the screen, the arrows move the picture.
    const frame = pictureRef.current
    if (frame && event.target === frame && frame.scrollWidth > frame.clientWidth) return
    event.preventDefault()
    onSideChange(event.key === "ArrowLeft" ? "before" : "after")
  }

  const sides = before
    ? [
        { side: "before" as const, shot: before, label: `Before · v${previousVersion}` },
        { side: "after" as const, shot: after, label: `After · v${version}` },
      ]
    : [{ side: "after" as const, shot: after, label: `New · v${version}` }]

  return (
    <dialog ref={dialogRef} aria-label={change.title} className={styles.dialog} onKeyDown={handleKeyDown}>
      <div className={styles.bar}>
        <p className={styles.title}>{change.title}</p>
        <div className={styles.sides}>
          {sides.map((entry) => (
            <button key={entry.side} type="button" aria-pressed={entry.side === side} onClick={() => onSideChange(entry.side)}>{entry.label}</button>
          ))}
        </div>
        <button type="button" aria-label="Close" className={styles.close} onClick={() => dialogRef.current?.close()}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div ref={pictureRef} role="group" aria-label="Picture" tabIndex={0} className={styles.picture} onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}>
        {sides.map((entry) => {
          const picture = entry.shot.full ?? entry.shot
          return (
            <img
              key={entry.side}
              src={picture.src}
              alt={entry.shot.alt}
              width={picture.width}
              height={picture.height}
              hidden={entry.side !== side}
              style={{ minWidth: `min(${picture.width / CAPTURE_SCALE}px, var(--readable-width))` }}
            />
          )
        })}
      </div>
    </dialog>
  )
}

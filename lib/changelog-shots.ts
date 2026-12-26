export interface Picture {
  src: string
  width: number
  height: number
}

// The page shows the part that changed; `full` is the whole window for the enlarged view (null: the picture is whole already).
export interface Shot extends Picture {
  alt: string
  full: Picture | null
}

// Percent of a picture.
export interface Area {
  left: number
  top: number
  width: number
  height: number
}

export interface ScreenChange {
  id: string
  title: string
  description: string
  // Marked in the picture. For a change that cannot be cut out small enough to stand by itself.
  highlight: Area | null
  // Where the picture was cut out of the whole window; null when it was not.
  part: Area | null
  before: Shot | null
  after: Shot
}

export interface ReleaseShots {
  version: string
  previousVersion: string
  updatedAt: string
  ogImage: string
  changes: ScreenChange[]
}

interface JsonContext {
  keys(): string[]
  (key: string): ReleaseShots
}

declare const require: { context(directory: string, recursive: boolean, pattern: RegExp): JsonContext }

// webpack reads the folder at build time, so a new JSON file needs no import line here.
// The files are checked before that by scripts/changelog-shots/check.mjs (part of `pnpm build`).
const files = require.context("../content/changelog", false, /^\.\/.*\.json$/)

export const allReleaseShots: ReleaseShots[] = files.keys().map((key) => files(key))

export function findReleaseShots(version: string): ReleaseShots | null {
  return allReleaseShots.find((release) => release.version === version) ?? null
}

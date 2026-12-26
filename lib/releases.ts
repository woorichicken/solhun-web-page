import { desc, inArray } from "drizzle-orm"
import { db, changelogs, type Changelog } from "@/lib/db"
import { toReleaseHighlight } from "@/lib/recent-releases"

export interface ReleaseLink {
  version: string
  title: string
}

const VERSION_PATTERN = /^\d+\.\d+\.\d+$/

export function isVersion(value: string): boolean {
  return VERSION_PATTERN.test(value)
}

// Older rows were saved without the leading "v" (1.1.1), newer ones with it (v1.63.0). Addresses never have it.
export function withoutV(version: string): string {
  return version.replace(/^v/, "")
}

export function releasePath(version: string): string {
  return `/changelog/${withoutV(version)}`
}

function compareVersions(a: string, b: string): number {
  const [left, right] = [a, b].map((version) => version.split(".").map(Number))
  const different = left.findIndex((part, index) => part !== right[index])
  return different === -1 ? 0 : left[different] - right[different]
}

export async function getRelease(version: string): Promise<Changelog | null> {
  const [row] = await db.select().from(changelogs).where(inArray(changelogs.version, [version, `v${version}`])).limit(1)
  return row ?? null
}

// By number, not by date: v1.4.0 was saved after v1.4.1.
export async function getNeighbours(version: string): Promise<{ older: ReleaseLink | null; newer: ReleaseLink | null }> {
  const rows = await db
    .select({ version: changelogs.version, title: changelogs.title, date: changelogs.date, description: changelogs.description })
    .from(changelogs)
    .orderBy(desc(changelogs.createdAt))
  const releases = rows
    .map((row) => ({ version: withoutV(row.version), title: toReleaseHighlight(row).title }))
    .sort((a, b) => compareVersions(a.version, b.version))
  const index = releases.findIndex((release) => release.version === version)
  return { older: releases[index - 1] ?? null, newer: releases[index + 1] ?? null }
}

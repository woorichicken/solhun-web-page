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

// Pictures can be here before the release is in the changelog; until then its page is 404.
export function onlySaved<T extends { version: string }>(releases: T[], savedVersions: string[]): T[] {
  const saved = new Set(savedVersions.map(withoutV))
  return releases.filter((release) => saved.has(release.version))
}

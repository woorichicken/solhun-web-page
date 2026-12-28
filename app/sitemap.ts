import { MetadataRoute } from "next"
import { desc } from "drizzle-orm"
import { SITE_URL } from "@/lib/site"
import { db, changelogs } from "@/lib/db"
import { allReleaseShots } from "@/lib/changelog-shots"
import { onlySaved, releasePath } from "@/lib/release-version"
import { guides, GUIDES_UPDATED_AT } from "@/lib/guides"

// canonical/sitemap 은 리디렉트 없이 200 을 주는 정식 주소로 통일한다(lib/site.ts).
// (리디렉트되는 주소를 쓰면 Search Console 이 모든 URL 을 "리디렉션이 포함된 페이지"로 처리해 색인이 밀린다)
const baseUrl = SITE_URL

export const revalidate = 3600

type ChangeFrequency = MetadataRoute.Sitemap[number]["changeFrequency"]

interface SitemapPage {
  path: string
  updatedAt: string
  changeFrequency: ChangeFrequency
  priority: number
}

const CHANGELOG_PATH = "/changelog"

const PAGES: SitemapPage[] = [
  { path: "", updatedAt: "2026-12-26", changeFrequency: "weekly", priority: 1 },
  { path: "/apps/fair-social-ops", updatedAt: "2026-09-14", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", updatedAt: "2026-12-26", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", updatedAt: "2026-09-14", changeFrequency: "yearly", priority: 0.3 },
  { path: "/docs", updatedAt: "2026-12-27", changeFrequency: "weekly", priority: 0.7 },
  { path: "/guides", updatedAt: GUIDES_UPDATED_AT, changeFrequency: "monthly", priority: 0.8 },
  ...guides.map((guide): SitemapPage => ({
    path: `/guides/${guide.slug}`,
    updatedAt: GUIDES_UPDATED_AT,
    changeFrequency: "monthly",
    priority: 0.7,
  })),
  { path: "/docs/ai-control-api", updatedAt: "2026-12-29", changeFrequency: "monthly", priority: 0.7 },
  { path: "/docs/bots", updatedAt: "2026-12-27", changeFrequency: "monthly", priority: 0.6 },
  { path: "/docs/your-macs", updatedAt: "2026-12-27", changeFrequency: "monthly", priority: 0.6 },
  { path: "/docs/how-it-runs", updatedAt: "2026-12-26", changeFrequency: "monthly", priority: 0.6 },
  { path: "/docs/plugins", updatedAt: "2026-12-26", changeFrequency: "monthly", priority: 0.6 },
  { path: "/docs/remote-hosts", updatedAt: "2026-12-27", changeFrequency: "monthly", priority: 0.6 },
  { path: CHANGELOG_PATH, updatedAt: "2026-12-07", changeFrequency: "weekly", priority: 0.7 },
  { path: "/gallery", updatedAt: "2026-12-07", changeFrequency: "monthly", priority: 0.5 },
  { path: "/compare/cli-agents", updatedAt: "2026-12-07", changeFrequency: "monthly", priority: 0.6 },
  { path: "/compare/antigravity-cursor", updatedAt: "2026-12-17", changeFrequency: "monthly", priority: 0.6 },
]

// Newest first.
async function getSavedReleases(): Promise<Array<{ version: string; createdAt: Date }>> {
  try {
    return await db
      .select({ version: changelogs.version, createdAt: changelogs.createdAt })
      .from(changelogs)
      .orderBy(desc(changelogs.createdAt))
  } catch (error) {
    console.error("Failed to fetch releases for sitemap:", error)
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const savedReleases = await getSavedReleases()
  const latestReleaseDate = savedReleases[0]?.createdAt
  // Releases with pictures only: the others repeat what /changelog already says.
  const releasePages = onlySaved(allReleaseShots, savedReleases.map((release) => release.version)).map((release): SitemapPage => ({
    path: releasePath(release.version),
    updatedAt: release.updatedAt,
    changeFrequency: "yearly",
    priority: 0.5,
  }))

  return [...PAGES, ...releasePages].map((page) => {
    const staticDate = new Date(page.updatedAt)
    const lastModified =
      page.path === CHANGELOG_PATH && latestReleaseDate && latestReleaseDate > staticDate
        ? latestReleaseDate
        : staticDate

    return {
      url: `${baseUrl}${page.path}`,
      lastModified,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    }
  })
}

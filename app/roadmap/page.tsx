import { Metadata } from "next";
import { RoadmapClient } from "./roadmap-client";
import { PageWrapper } from "@/components/page-wrapper";
import { db, roadmaps, type Roadmap } from "@/lib/db";
import { asc } from "drizzle-orm";
import { unstable_noStore as noStore } from "next/cache";

export const metadata: Metadata = {
  title: "Roadmap",
  description: "Explore planned features and current development work for CLI Manager, the macOS workspace for CLI agents.",
  alternates: { canonical: "/roadmap" },
  openGraph: {
    type: "website",
    url: "/roadmap",
    title: "Roadmap | CLI Manager",
    description: "Explore planned features and current development work for CLI Manager, the macOS workspace for CLI agents.",
    siteName: "CLI Manager",
    locale: "en_US",
    images: [{ url: "/og-climanager.png", width: 1200, height: 630, alt: "CLI Manager" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Roadmap | CLI Manager",
    description: "Explore planned features and current development work for CLI Manager, the macOS workspace for CLI agents.",
    images: ["/og-climanager.png"],
  },
};

// Fetch data from server
async function getRoadmaps(): Promise<Roadmap[]> {
  noStore(); // Disable caching completely
  try {
    const result = await db
      .select()
      .from(roadmaps)
      .orderBy(asc(roadmaps.order), asc(roadmaps.createdAt));
    return result;
  } catch (error) {
    console.error("Failed to fetch roadmaps:", error);
    return [];
  }
}

export default async function RoadmapPage() {
  const data = await getRoadmaps();

  return (
    <PageWrapper>
      <div className="w-full max-w-3xl mx-auto px-6">
        <div className="mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-[#37322F] mb-4 font-serif">
            Development Roadmap
          </h1>
          <p className="text-[#605A57] text-base md:text-lg leading-relaxed font-sans">
            Here's what we're currently working on and what we plan to build next.
          </p>
        </div>
        <RoadmapClient roadmaps={data} />
      </div>
    </PageWrapper>
  );
}

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { PageWrapper } from "@/components/page-wrapper"
import { guides, GUIDES_UPDATED_AT, GUIDES_UPDATED_LABEL } from "@/lib/guides"
import { SITE_URL } from "@/lib/site"

type GuidePageProps = { params: { slug: string } }

export const dynamicParams = false

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }))
}

export function generateMetadata({ params }: GuidePageProps): Metadata {
  const guide = guides.find((entry) => entry.slug === params.slug)
  if (!guide) notFound()

  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url: `/guides/${guide.slug}`,
      type: "article",
      modifiedTime: GUIDES_UPDATED_AT,
      images: [{ url: "/og-climanager.png", width: 1200, height: 630, alt: guide.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.description,
      images: ["/og-climanager.png"],
    },
  }
}

export default function GuidePage({ params }: GuidePageProps) {
  const guide = guides.find((entry) => entry.slug === params.slug)
  if (!guide) notFound()

  const pageUrl = `${SITE_URL}/guides/${guide.slug}`
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: guide.title,
      description: guide.description,
      url: pageUrl,
      mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
      inLanguage: "en",
      dateModified: GUIDES_UPDATED_AT,
      image: `${SITE_URL}${guide.image}`,
      author: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
      publisher: { "@type": "Organization", name: "CLI Manager", url: SITE_URL },
      about: { "@type": "SoftwareApplication", name: "CLI Manager" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
        { "@type": "ListItem", position: 3, name: guide.title, item: pageUrl },
      ],
    },
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageWrapper>
        <main className="w-full px-5 sm:px-8 md:px-16 py-10 text-[#49423D]">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 mb-6 text-sm leading-6 text-[#605A57]">
            <Link href="/" className="underline underline-offset-4">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/guides" className="underline underline-offset-4">Guides</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{guide.title}</span>
          </nav>
          <article className="max-w-3xl mx-auto">
            <header>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-tight">{guide.title}</h1>
              <p className="mt-5 text-lg leading-8 text-[#605A57]">{guide.answer}</p>
              <p className="mt-4 text-sm leading-6 text-[#605A57]">By CLI Manager · Updated <time dateTime={GUIDES_UPDATED_AT}>{GUIDES_UPDATED_LABEL}</time></p>
              <p className="mt-2 text-sm leading-6 text-[#605A57]"><strong>For:</strong> {guide.audience}</p>
            </header>
            <nav aria-label="On this page" className="my-8 rounded-xl border border-[rgba(55,50,47,0.15)] bg-white p-5 sm:p-6">
              <h2 className="text-base font-semibold">On this page</h2>
              <ul className="mt-3 space-y-2">
                {guide.sections.map((section) => (
                  <li key={section.id}><a href={`#${section.id}`} className="text-sm leading-6 underline underline-offset-4 text-[#605A57]">{section.title}</a></li>
                ))}
              </ul>
            </nav>
            <figure className="my-8">
              <img src={guide.image} alt={guide.imageAlt} width={1920} height={1200} loading="lazy" decoding="async" className="w-full h-auto rounded-xl border border-[rgba(55,50,47,0.15)]" />
              <figcaption className="mt-3 text-sm leading-6 text-[#605A57]">{guide.imageAlt}. Interface details may vary by app version.</figcaption>
            </figure>
            {guide.sections.map((section) => (
              <section key={section.id} id={section.id} className="my-10 scroll-mt-28">
                <h2 className="text-2xl font-semibold tracking-tight leading-8">{section.title}</h2>
                {section.paragraphs.map((paragraph) => <p key={paragraph} className="mt-4 text-base leading-8 text-[#605A57]">{paragraph}</p>)}
                {section.steps && <ol className="mt-4 list-decimal pl-6 space-y-3 text-base leading-8 text-[#605A57]">{section.steps.map((step) => <li key={step} className="pl-1">{step}</li>)}</ol>}
                {section.bullets && <ul className="mt-4 list-disc pl-6 space-y-3 text-base leading-8 text-[#605A57]">{section.bullets.map((item) => <li key={item} className="pl-1">{item}</li>)}</ul>}
              </section>
            ))}
            <section aria-labelledby="references-heading" className="my-10 border-t border-[rgba(55,50,47,0.15)] pt-8">
              <h2 id="references-heading" className="text-xl font-semibold">References and next steps</h2>
              <ul className="mt-4 space-y-3">
                {guide.references.map((reference) => <li key={reference.href}><Link href={reference.href} className="text-base leading-7 underline underline-offset-4 text-[#605A57]">{reference.label}</Link></li>)}
              </ul>
            </section>
            <aside aria-labelledby="related-heading" className="rounded-xl border border-[rgba(55,50,47,0.15)] bg-white p-6">
              <h2 id="related-heading" className="text-xl font-semibold">Related guides</h2>
              <ul className="mt-4 space-y-3">
                {guide.related.map((slug) => {
                  const related = guides.find((entry) => entry.slug === slug)
                  return related ? <li key={slug}><Link href={`/guides/${slug}`} className="text-base leading-7 underline underline-offset-4 text-[#605A57]">{related.title}</Link></li> : null
                })}
              </ul>
              <Link href="/guides" className="inline-block mt-6 text-sm font-medium underline underline-offset-4">All workflow guides</Link>
            </aside>
          </article>
        </main>
      </PageWrapper>
    </>
  )
}

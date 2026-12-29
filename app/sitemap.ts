import { MetadataRoute } from 'next'
import { getAllSlugs, getPost } from '@/lib/blog'
import { ORIGIN } from '@/lib/business'
import { toPacificIso } from '@/lib/schema'
import { LUXE_VIDEOS, videoUrl } from '@/lib/videos'

export const revalidate = 3600

// Baseline catalog & North Idaho authority update timestamp (dynamically advances
// whenever any newer article modification timestamp is published).
const CATALOG_LAST_MODIFIED = '2026-12-29T10:30:00-08:00'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = ORIGIN

  const slugs = await getAllSlugs()
  const posts = await Promise.all(slugs.map((s) => getPost(s)))

  let latestPostMs = new Date(CATALOG_LAST_MODIFIED).getTime()
  let latestDynamicIso = CATALOG_LAST_MODIFIED

  const blogPosts: MetadataRoute.Sitemap = slugs.map((slug, i) => {
    const post = posts[i]
    const rawDate = post?.dateModified || post?.date
    const iso = rawDate ? toPacificIso(rawDate) : CATALOG_LAST_MODIFIED
    const ms = new Date(iso).getTime()
    if (Number.isFinite(ms) && ms > latestPostMs) {
      latestPostMs = ms
      latestDynamicIso = iso
    }
    return {
      url: `${baseUrl}/blog/${slug}`,
      lastModified: iso,
      changeFrequency: 'monthly',
      priority: 0.6,
    }
  })

  const currentDate = latestDynamicIso

  return [
    // Core pages
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/gallery`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/book`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/glossary`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/leave-a-review`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    ...["/hunter-douglas-coeur-d-alene", "/hunter-douglas-post-falls", "/hunter-douglas-hayden", "/hunter-douglas-rathdrum", "/hunter-douglas-sandpoint", "/products/hunter-douglas", "/products/two", "/products/aluminum-shutters", "/products/norman"].map(path => ({ url: `${baseUrl}${path}`, lastModified: currentDate, changeFrequency: "monthly" as const, priority: 0.8 })),
    // Product pages
    {
      url: `${baseUrl}/products`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/products/blinds`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/products/cellular-shades`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/products/solar-shades`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/products/exterior-solar-shades`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/products/roller-shades`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/products/roman-shades`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/products/banded-shades`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/products/motorization`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/products/shutters`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    // Service area pages
    {
      url: `${baseUrl}/areas`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/areas/coeur-d-alene`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/areas/post-falls`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/areas/hayden`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/areas/rathdrum`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/areas/sandpoint`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    // All blog posts — dynamically generated from content/blog
    ...blogPosts,
    ...LUXE_VIDEOS.map(video => ({
      url: videoUrl(video),
      lastModified: video.uploadDate,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]
}

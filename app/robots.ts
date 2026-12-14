import type { MetadataRoute } from 'next'
import { ORIGIN } from '../lib/business'

const ALLOW = ['/', '/api/capabilities/']
const DISALLOW = ['/admin', '/api']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ALLOW,
        disallow: DISALLOW,
      },
      // OpenAI
      { userAgent: 'GPTBot', allow: ALLOW, disallow: DISALLOW },
      { userAgent: 'ChatGPT-User', allow: ALLOW, disallow: DISALLOW },
      { userAgent: 'OAI-SearchBot', allow: ALLOW, disallow: DISALLOW },
      // Anthropic / Claude
      { userAgent: 'anthropic-ai', allow: ALLOW, disallow: DISALLOW },
      { userAgent: 'ClaudeBot', allow: ALLOW, disallow: DISALLOW },
      { userAgent: 'Claude-Web', allow: ALLOW, disallow: DISALLOW },
      // Google
      { userAgent: 'Google-Extended', allow: ALLOW, disallow: DISALLOW },
      { userAgent: 'Googlebot', allow: ALLOW, disallow: DISALLOW },
      // Perplexity
      { userAgent: 'PerplexityBot', allow: ALLOW, disallow: DISALLOW },
      // Meta
      { userAgent: 'meta-externalagent', allow: ALLOW, disallow: DISALLOW },
      { userAgent: 'FacebookBot', allow: ALLOW, disallow: DISALLOW },
      // Apple
      { userAgent: 'Applebot', allow: ALLOW, disallow: DISALLOW },
      { userAgent: 'Applebot-Extended', allow: ALLOW, disallow: DISALLOW },
      // Amazon
      { userAgent: 'Amazonbot', allow: ALLOW, disallow: DISALLOW },
      // Cohere
      { userAgent: 'cohere-ai', allow: ALLOW, disallow: DISALLOW },
      // You.com
      { userAgent: 'YouBot', allow: ALLOW, disallow: DISALLOW },
      // Common Crawl (used by many LLM training pipelines)
      { userAgent: 'CCBot', allow: ALLOW, disallow: DISALLOW },
    ],
    sitemap: `${ORIGIN}/sitemap.xml`,
  }
}

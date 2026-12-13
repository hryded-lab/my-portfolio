import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/profile'

// Replaces the old hand-maintained public/sitemap.xml, whose lastmod dates had to be
// edited by hand and silently went stale.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`,        lastModified: new Date(), changeFrequency: 'monthly', priority: 1 },
    { url: `${SITE_URL}/profile`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
  ]
}

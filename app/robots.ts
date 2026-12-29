export const dynamic = 'force-static'

import type { MetadataRoute } from 'next'

const SITE_URL = 'https://www.performancerunning.pt'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}

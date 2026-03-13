import { MetadataRoute } from 'next';
 
export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://staticform-nine.vercel.app";

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/f/', '/dashboard/', '/login', '/signup'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

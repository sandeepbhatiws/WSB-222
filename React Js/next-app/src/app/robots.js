export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin-panel/','view-profile', 'change-password', 'checkout'],
    },
    sitemap: 'https://acme.com/sitemap.xml',
  }
}
import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seoRoutes';

// Internal / transactional paths kept out of all crawlers.
// NOTE: /pieteikties-treninam is deliberately NOT here — it is the public
// signup CTA and must stay fetchable for link previews (facebookexternalhit
// treats a robots.txt block as an error and drops the preview).
const DISALLOW = ['/admin', '/api/', '/bilete/', '/skeneris'];

// Search engines + AI / LLM crawlers we explicitly welcome, so the site can
// appear both in classic search results and in AI answer engines / assistants.
// (The catch-all `*` rule already allows them; these explicit groups make the
// permission unambiguous and survive any future restrictive defaults.) Every
// bot still honours the same Disallow list above.
const WELCOME_BOTS = [
  // Search engines
  'Googlebot',
  'Bingbot',
  'Slurp',
  'DuckDuckBot',
  'YandexBot',
  'Applebot',
  // AI / LLM crawlers & answer engines
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-Web',
  'Claude-SearchBot',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Amazonbot',
  'Bytespider',
  'Meta-ExternalAgent',
  'meta-externalagent',
  'cohere-ai',
  'Diffbot',
  'Timpibot',
  'YouBot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: DISALLOW },
      { userAgent: WELCOME_BOTS, allow: '/', disallow: DISALLOW },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

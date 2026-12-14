import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { NEWS_COUNTRY_CODES } from './lib/news-country';
import { NEWS_RAILS, NEWS_TOPICS } from './lib/news-topics';

const newsTypes = ['official', 'milestone', 'community', 'global', 'opinion'] as const;
const newsRegions = ['uae', 'mena', 'global'] as const;

// Commons taxonomy
const commonsTypes = ['insight', 'reference', 'artifact', 'utility'] as const;
const useCases = [
  'payments',
  'data',
  'underwriting',
  'sme',
  'retail',
  'compliance',
  'identity',
  'onboarding',
] as const;
const audiences = ['bank', 'tpp', 'developer', 'regulator', 'all'] as const;
const maturityLevels = ['concept', 'demo', 'production-ready'] as const;
const licenses = ['mit', 'apache-2.0', 'cc-by-4.0', 'proprietary', 'unlicensed'] as const;
const sourcePlatforms = ['github', 'substack', 'medium', 'blog', 'research', 'other'] as const;

// AI Developer Tools taxonomy
const aiToolCategories = [
  'prompt',
  'mcp-server',
  'agent',
  'ide-extension',
  'workflow',
  'knowledge-base',
  'code-generator',
  'testing-tool',
] as const;

const aiPlatforms = [
  'claude-code',
  'cursor',
  'copilot',
  'windsurf',
  'openai-codex',
  'continue-dev',
  'aider',
  'mcp',
  'platform-agnostic',
] as const;

const aiAccelerates = [
  'api-integration',
  'consent-management',
  'compliance-checking',
  'sandbox-testing',
  'security-implementation',
  'participant-onboarding',
  'data-mapping',
  'monitoring',
  'documentation',
] as const;

const newsCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    type: z.enum(newsTypes),
    region: z.enum(newsRegions),
    /**
     * Where the story is from. One ISO 3166-1 alpha-2 code, `EU` for an
     * EU-level or Europe-wide item, or `XK` for Kosovo. A list when the story
     * is clearly about more than one country. Omitted when the place is unclear.
     */
    country: z
      .union([z.enum(NEWS_COUNTRY_CODES), z.array(z.enum(NEWS_COUNTRY_CODES)).min(1)])
      .optional(),
    /** Running themes with their own page, such as `agentic` for /news/agentic/. */
    topics: z.array(z.enum(NEWS_TOPICS)).default([]),
    /** The rail a topic-tagged story is about (open finance, cards, policy, other). */
    rail: z.enum(NEWS_RAILS).optional(),
    author: z.string().default('Community'),
    source: z.string().url().optional(),
    /**
     * Who wrote the post. External coverage has a `source` URL. Digests and
     * analysis are published here and have no `source`. Omitted files are
     * classified from `source` and the slug.
     */
    origin: z.enum(['external', 'digest', 'analysis']).optional(),
    /** Publisher homepage when `source` is an aggregator redirect. */
    publisher: z.string().url().optional(),
    description: z.string().optional(),
    // Public path. SVG covers are inlined; a same-name PNG is the social image.
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    imageCaption: z.string().optional(),
    featured: z.boolean().default(false),
    external: z.boolean().default(false),
  }),
});

const commonsCollection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/commons' }),
  schema: z.object({
    // Core fields
    title: z.string(),
    type: z.enum(commonsTypes),
    summary: z.string(),
    date: z.coerce.date(),

    // Context (mandatory for references)
    whyItMatters: z.string().optional(),

    // Taxonomy
    useCases: z.array(z.enum(useCases)).default([]),
    audience: z.array(z.enum(audiences)).default(['all']),
    maturity: z.enum(maturityLevels).default('concept'),
    license: z.enum(licenses).optional(),

    // Source information
    source: z
      .object({
        platform: z.enum(sourcePlatforms),
        url: z.string().url().optional(),
      })
      .optional(),

    // Authorship
    authoredByContributor: z.boolean().default(true),
    contributor: z.string(),
    contributorUrl: z.string().url().optional(),

    // Links
    links: z
      .object({
        github: z.string().url().optional(),
        demo: z.string().url().optional(),
        docs: z.string().url().optional(),
        article: z.string().url().optional(),
      })
      .optional(),

    // Unverified proposal examples must never enter public routes or search.
    draft: z.boolean().default(false),

    // Governance
    disclaimers: z.array(z.string()).default([]),
    featured: z.boolean().default(false),

    // AI Developer Tool metadata (optional — activates enhanced display)
    aiTool: z
      .object({
        category: z.enum(aiToolCategories),
        platforms: z.array(z.enum(aiPlatforms)).min(1),
        installCommands: z
          .array(
            z.object({
              platform: z.enum(aiPlatforms),
              command: z.string(),
              label: z.string().optional(),
            })
          )
          .default([]),
        mcpTransport: z.enum(['stdio', 'http', 'sse']).optional(),
        mcpTools: z.array(z.string()).default([]),
        version: z.string().optional(),
        accelerates: z.array(z.enum(aiAccelerates)).default([]),
        snippet: z.string().optional(),
        prerequisites: z.string().optional(),
      })
      .optional(),
  }),
});

export const collections = {
  news: newsCollection,
  commons: commonsCollection,
};

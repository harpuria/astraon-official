import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const localized = z.object({ en: z.string().min(1), ko: z.string().min(1) });
const httpsUrl = z.url({ protocol: /^https$/ });

const games = defineCollection({
  loader: glob({ base: './src/content/games', pattern: '*.json' }),
  schema: ({ image }) =>
    z.object({
      title: localized,
      titleNote: localized.partial().optional(),
      summary: localized,
      description: localized,
      genre: localized,
      status: z.enum(['in-development', 'coming-soon', 'released', 'archived']),
      cover: z.object({ src: image(), alt: localized, kind: z.enum(['concept', 'official']) }),
      features: z.array(localized).default([]),
      platforms: z
        .array(
          z.object({
            id: z.enum(['crazygames', 'google-play', 'app-store', 'steam']),
            url: httpsUrl,
            public: z.boolean(),
          }),
        )
        .default([]),
      screenshots: z
        .array(
          z.object({
            src: image(),
            alt: localized,
            kind: z.enum(['concept', 'official']),
            public: z.boolean(),
          }),
        )
        .default([]),
      trailerUrl: httpsUrl.optional(),
      /** 예시 데이터. 공개 상태로 남아 있으면 release:check가 실패한다. */
      sample: z.boolean().default(false),
      order: z.number().default(0),
      published: z.boolean(),
    }),
});

// 파일 위치: news/<en|ko>/<slug>.md
const news = defineCollection({
  loader: glob({ base: './src/content/news', pattern: '{en,ko}/*.md' }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    publishedAt: z.coerce.date(),
    /** 관련 게임의 slug. 게임 상세에도 이 글이 표시된다. */
    game: reference('games').optional(),
    published: z.boolean(),
  }),
});

// 파일 위치: legal/<en|ko>/<privacy|terms>-<시행일 또는 draft>.md. 개정할 때마다 파일을 새로 만든다.
const legal = defineCollection({
  loader: glob({ base: './src/content/legal', pattern: '{en,ko}/*.md' }),
  schema: z.object({
    type: z.enum(['privacy', 'terms']),
    title: z.string(),
    description: z.string(),
    /** 시행일. 없으면 초안이며, 시행일이 있는 개정판이 하나도 없을 때만 '시행 전'으로 표시된다. */
    effectiveDate: z.coerce.date().optional(),
    /** 시행 전에 정해야 할 항목. 남아 있으면 release:check가 실패한다. */
    pending: z.array(z.string()).default([]),
  }),
});

// 파일 위치: game-docs/<en|ko>/<게임 slug>-<문서>.md. 게임과 문서 종류는 머리말의 game, type이 정한다.
const gameDocs = defineCollection({
  loader: glob({ base: './src/content/game-docs', pattern: '{en,ko}/*.md' }),
  schema: z.object({
    game: reference('games'),
    type: z.enum(['support', 'privacy', 'terms', 'account-deletion']),
    title: z.string(),
    description: z.string(),
    sample: z.boolean().default(false),
    published: z.boolean(),
  }),
});

export const collections = { games, news, legal, gameDocs };

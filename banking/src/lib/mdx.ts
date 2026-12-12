// Compiles one post's MDX at build time (server only) and returns the React component plus build-time data.
import { compile, run } from '@mdx-js/mdx';
import type { ComponentType } from 'react';
import * as runtime from 'react/jsx-runtime';
import remarkGfm from 'remark-gfm';
import type { Post } from './posts';
import {
  type FaqEntry,
  type GlossaryEntry,
  remarkFaq,
  remarkGlossary,
  remarkHeadings,
  remarkMermaid,
  type TocItem,
} from './remark/plugins';

export interface CompiledPost {
  readonly Content: ComponentType<{ components?: Record<string, unknown> }>;
  readonly toc: readonly TocItem[];
  readonly glossary: readonly GlossaryEntry[];
  readonly faq: readonly FaqEntry[];
}

export const REMARK_PLUGINS = [remarkGfm, remarkMermaid, remarkGlossary, remarkHeadings, remarkFaq];

export async function compilePostSource(body: string, path: string) {
  return compile({ value: body, path }, { outputFormat: 'function-body', remarkPlugins: REMARK_PLUGINS });
}

const cache = new Map<string, Promise<CompiledPost>>();

async function build(post: Post): Promise<CompiledPost> {
  const file = await compilePostSource(post.body, post.file);
  const mod = await run(String(file), { ...runtime, baseUrl: import.meta.url });
  return {
    Content: mod.default as CompiledPost['Content'],
    toc: file.data.orizToc ?? [],
    glossary: file.data.orizGlossary ?? [],
    faq: file.data.orizFaq ?? [],
  };
}

export function compilePost(post: Post): Promise<CompiledPost> {
  let pending = cache.get(post.frontmatter.slug);
  if (!pending) {
    pending = build(post);
    cache.set(post.frontmatter.slug, pending);
  }
  return pending;
}

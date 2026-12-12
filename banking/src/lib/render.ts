// Server only: renders a compiled MDX post to static HTML at build time.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mdxComponents } from '@/components/mdx';
import { compilePost } from './mdx';
import type { Post } from './posts';

export async function renderPost(post: Post) {
  const compiled = await compilePost(post);
  const html = renderToStaticMarkup(createElement(compiled.Content, { components: mdxComponents }));
  return { html, toc: compiled.toc, faq: compiled.faq };
}

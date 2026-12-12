// Build-time remark plugins: heading IDs and the table of contents, Mermaid code blocks as <Mermaid />,
// glossary popovers from each post's "Glossary" table, and FAQ extraction for FAQPage JSON-LD.
import type { Heading, Nodes, Parent, Root, RootContent, Table, Text } from 'mdast';
import type { MdxJsxFlowElement, MdxJsxTextElement } from 'mdast-util-mdx-jsx';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';
import { createSlugger, nodeText } from './text';

export interface TocItem {
  readonly id: string;
  readonly title: string;
  readonly depth: 2 | 3;
}

export interface GlossaryEntry {
  readonly term: string;
  readonly definition: string;
  readonly keys: readonly string[];
}

export interface FaqEntry {
  readonly question: string;
  readonly answer: string;
}

declare module 'vfile' {
  interface DataMap {
    orizToc: TocItem[];
    orizGlossary: GlossaryEntry[];
    orizFaq: FaqEntry[];
  }
}

function setId(node: Heading, id: string): void {
  node.data = node.data ?? {};
  const data = node.data as { hProperties?: Record<string, unknown> };
  data.hProperties = { ...data.hProperties, id };
}

/** Gives every heading a unique id and stores h2/h3 entries in `file.data.toc`. */
export function remarkHeadings() {
  return (tree: Root, file: VFile): void => {
    const slug = createSlugger();
    const toc: TocItem[] = [];
    visit(tree, 'heading', (node: Heading) => {
      const title = nodeText(node).trim();
      const id = slug(title);
      setId(node, id);
      if (node.depth === 2 || node.depth === 3) toc.push({ id, title, depth: node.depth });
    });
    file.data.orizToc = toc;
  };
}

/** Turns ```mermaid code blocks into <Mermaid chart="..." />, rendered lazily in the browser. */
export function remarkMermaid() {
  return (tree: Root): void => {
    visit(tree, 'code', (node, index, parent) => {
      if (node.lang !== 'mermaid' || !parent || index === undefined) return;
      const element: MdxJsxFlowElement = {
        type: 'mdxJsxFlowElement',
        name: 'Mermaid',
        attributes: [{ type: 'mdxJsxAttribute', name: 'chart', value: node.value }],
        children: [],
      };
      (parent.children as RootContent[])[index] = element;
    });
  };
}

const GLOSSARY_HEADING = /^glossary$/i;

/** Match keys for one glossary term: "AMB / QAB" gives AMB and QAB; "Utilisation (CUR)" gives both words. */
export function glossaryKeys(term: string): string[] {
  const keys = new Set<string>();
  for (const part of term.split(/\s+\/\s+/)) {
    const paren = /\(([^)]+)\)/.exec(part);
    const base = part.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    if (base.length >= 2) keys.add(base);
    if (paren?.[1] && paren[1].trim().length >= 2) keys.add(paren[1].trim());
  }
  return [...keys];
}

/** Reads the first table after a "## Glossary" heading: column 1 is the term, column 2 the meaning. */
export function extractGlossary(tree: Root): { entries: GlossaryEntry[]; table: Table | undefined } {
  const children = tree.children;
  const start = children.findIndex(
    (node) => node.type === 'heading' && node.depth === 2 && GLOSSARY_HEADING.test(nodeText(node).trim()),
  );
  if (start === -1) return { entries: [], table: undefined };
  for (let i = start + 1; i < children.length; i += 1) {
    const node = children[i];
    if (!node) break;
    if (node.type === 'heading' && node.depth <= 2) break;
    if (node.type !== 'table') continue;
    const entries = node.children.slice(1).flatMap((row) => {
      const term = row.children[0] ? nodeText(row.children[0]).trim() : '';
      const definition = row.children[1] ? nodeText(row.children[1]).trim() : '';
      return term && definition ? [{ term, definition, keys: glossaryKeys(term) }] : [];
    });
    return { entries, table: node };
  }
  return { entries: [], table: undefined };
}

const SKIP_TYPES = new Set(['heading', 'link', 'linkReference', 'inlineCode', 'code', 'mdxJsxTextElement']);
const SKIP_COMPONENTS = new Set(['NotAdvice', 'ToolLink', 'Chart', 'Mermaid']);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function keyPattern(key: string): RegExp {
  const flags = /[a-z]/.test(key) ? 'i' : '';
  return new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(key)}(?![A-Za-z0-9])`, flags);
}

/**
 * Wraps the first use of each glossary term in the post body with <Term definition="...">, which renders a
 * native HTML popover (no JavaScript). The glossary table itself and headings, links and code are skipped.
 */
export function remarkGlossary() {
  return (tree: Root, file: VFile): void => {
    const { entries, table } = extractGlossary(tree);
    file.data.orizGlossary = entries;
    if (entries.length === 0) return;

    const pending = entries.flatMap((entry, index) =>
      entry.keys.map((key) => ({ entry: index, pattern: keyPattern(key) })),
    );
    const used = new Set<number>();
    let counter = 0;

    const firstMatch = (value: string) => {
      let best: { index: number; length: number; entry: number } | undefined;
      for (const candidate of pending) {
        if (used.has(candidate.entry)) continue;
        const match = candidate.pattern.exec(value);
        if (match && (!best || match.index < best.index)) {
          best = { index: match.index, length: match[0].length, entry: candidate.entry };
        }
      }
      return best;
    };

    const walk = (parent: Parent): void => {
      for (let i = 0; i < parent.children.length; i += 1) {
        const child = parent.children[i] as Nodes;
        if (child === table || SKIP_TYPES.has(child.type)) continue;
        if (child.type === 'mdxJsxFlowElement' && SKIP_COMPONENTS.has(child.name ?? '')) continue;
        if (child.type === 'text') {
          const match = firstMatch(child.value);
          if (!match) continue;
          const entry = entries[match.entry];
          if (!entry) continue;
          used.add(match.entry);
          counter += 1;
          const before: Text = { type: 'text', value: child.value.slice(0, match.index) };
          const term: MdxJsxTextElement = {
            type: 'mdxJsxTextElement',
            name: 'Term',
            attributes: [
              { type: 'mdxJsxAttribute', name: 'id', value: `glossary-${counter}` },
              { type: 'mdxJsxAttribute', name: 'term', value: entry.term },
              { type: 'mdxJsxAttribute', name: 'definition', value: entry.definition },
            ],
            children: [{ type: 'text', value: child.value.slice(match.index, match.index + match.length) }],
          };
          const after: Text = { type: 'text', value: child.value.slice(match.index + match.length) };
          parent.children.splice(i, 1, ...([before, term, after] as never[]));
          i += 1; // continue with the text after the term
          continue;
        }
        if ('children' in child) walk(child as Parent);
      }
    };
    walk(tree);
  };
}

const FAQ_HEADING = /^(faqs?|frequently asked questions|common questions)\b/i;

/** Collects questions (h3) and answers under a "## FAQ" style heading into `file.data.faq`. */
export function remarkFaq() {
  return (tree: Root, file: VFile): void => {
    const faq: { question: string; answer: string[] }[] = [];
    let inFaq = false;
    for (const node of tree.children) {
      if (node.type === 'heading' && node.depth <= 2) {
        inFaq = node.depth === 2 && FAQ_HEADING.test(nodeText(node).trim());
        continue;
      }
      if (!inFaq) continue;
      if (node.type === 'heading' && node.depth === 3) {
        faq.push({ question: nodeText(node).trim(), answer: [] });
      } else if ((node.type === 'paragraph' || node.type === 'list') && faq.length > 0) {
        faq[faq.length - 1]?.answer.push(nodeText(node).trim());
      }
    }
    file.data.orizFaq = faq
      .filter((item) => item.answer.length > 0)
      .map((item) => ({ question: item.question, answer: item.answer.join(' ') }));
  };
}

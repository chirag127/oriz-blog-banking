import * as v from 'valibot';
import { parse } from 'yaml';

const DateString = v.pipe(
  v.union([v.string(), v.date()]),
  v.transform((value) => (typeof value === 'string' ? value : value.toISOString().slice(0, 10))),
  v.regex(/^\d{4}-\d{2}-\d{2}$/, 'Dates must be YYYY-MM-DD'),
);

const Slug = v.pipe(
  v.string(),
  v.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slugs are lowercase words joined by -'),
);

export const FrontmatterSchema = v.object({
  title: v.pipe(v.string(), v.minLength(1)),
  description: v.pipe(v.string(), v.minLength(1)),
  slug: Slug,
  hub: v.literal('banking'),
  category: Slug,
  subcategory: Slug,
  tags: v.array(v.string()),
  type: v.picklist(['pillar', 'supporting']),
  tldr: v.pipe(v.string(), v.minLength(1)),
  author: v.pipe(v.string(), v.minLength(1)),
  published: DateString,
  updated: DateString,
  lastChecked: DateString,
  ymyl: v.boolean(),
  sensitive: v.boolean(),
  sources: v.array(v.pipe(v.string(), v.url())),
});

export type Frontmatter = v.InferOutput<typeof FrontmatterSchema>;

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

/** Splits a post into validated frontmatter and the MDX body. Throws with the file name on any problem. */
export function parsePostSource(source: string, file: string): { frontmatter: Frontmatter; body: string } {
  const match = FRONTMATTER.exec(source);
  if (!match) throw new Error(`${file}: missing --- frontmatter block`);
  const result = v.safeParse(FrontmatterSchema, parse(match[1] ?? ''));
  if (!result.success) {
    const issues = result.issues.map((issue) => `${v.getDotPath(issue) ?? '(root)'}: ${issue.message}`);
    throw new Error(`${file}: invalid frontmatter\n- ${issues.join('\n- ')}`);
  }
  return { frontmatter: result.output, body: source.slice(match[0].length) };
}

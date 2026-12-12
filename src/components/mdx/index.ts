import { Anchor, Callout, NotAdvice, Table, Term, ToolLink } from './basic';
import { Chart } from './Chart';
import { Mermaid } from './Mermaid';

/** Components available to every post. Mermaid code blocks become <Mermaid /> at build time. */
export const mdxComponents = {
  Callout,
  NotAdvice,
  ToolLink,
  Term,
  Chart,
  Mermaid,
  table: Table,
  a: Anchor,
};

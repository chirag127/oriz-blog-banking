/**
 * A Mermaid diagram. The static HTML holds the diagram source; `src/scripts/enhance.ts` loads mermaid only when
 * the diagram scrolls near the screen, and draws it again when the theme changes.
 */
export function Mermaid({ chart }: { readonly chart: string }) {
  return (
    <div data-mermaid={chart} className="not-prose my-8 overflow-x-auto rounded-lg border p-4">
      <pre className="m-0 whitespace-pre-wrap text-xs text-muted-foreground">{chart}</pre>
    </div>
  );
}

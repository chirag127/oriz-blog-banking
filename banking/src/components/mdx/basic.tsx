// Server-rendered MDX components: no JavaScript ships for these.
import { ArrowUpRight, Info, Lightbulb, OctagonAlert, TriangleAlert } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

const CALLOUT = {
  info: { icon: Info, className: 'border-sky-500/40 bg-sky-500/5' },
  tip: { icon: Lightbulb, className: 'border-emerald-500/40 bg-emerald-500/5' },
  warning: { icon: TriangleAlert, className: 'border-amber-500/50 bg-amber-500/5' },
  danger: { icon: OctagonAlert, className: 'border-red-500/50 bg-red-500/5' },
} as const;

type CalloutType = keyof typeof CALLOUT;

export function Callout({
  type = 'info',
  title,
  children,
}: {
  readonly type?: CalloutType | string;
  readonly title?: string;
  readonly children?: ReactNode;
}) {
  const style = CALLOUT[(type in CALLOUT ? type : 'info') as CalloutType];
  const Icon = style.icon;
  return (
    <aside className={`not-prose my-6 flex gap-3 rounded-lg border p-4 ${style.className}`}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 text-[0.95rem] leading-relaxed [&_p]:my-1">
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </aside>
  );
}

export function NotAdvice() {
  return (
    <aside
      className="not-prose my-6 rounded-lg border border-dashed p-4 text-sm leading-relaxed text-muted-foreground"
      aria-label="Disclaimer"
    >
      <strong className="text-foreground">General information, not advice.</strong> This guide explains rules
      and products in plain words, with dated official sources. It is not financial, tax, legal or insurance
      advice and it does not rank or recommend any product. Check the current terms with your bank, insurer or
      a registered adviser before you act.
    </aside>
  );
}

/** Link to an oriz.in tool, for example app="money" tool="fd" goes to https://oriz.in/money/fd/. */
export function ToolLink({
  app,
  tool,
  label,
}: {
  readonly app: string;
  readonly tool: string;
  readonly label: string;
}) {
  const href = `https://oriz.in/${encodeURIComponent(app)}/${encodeURIComponent(tool)}/`;
  return (
    <a
      href={href}
      className="not-prose my-6 flex items-center justify-between gap-3 rounded-lg border bg-card p-4 font-medium no-underline transition-colors hover:bg-accent"
    >
      <span>
        <span className="block text-xs font-normal uppercase tracking-wide text-muted-foreground">
          Free tool
        </span>
        {label}
      </span>
      <ArrowUpRight className="size-5 shrink-0" aria-hidden="true" />
    </a>
  );
}

/** Glossary term: a native HTML popover, so it works without JavaScript. */
export function Term({
  id,
  term,
  definition,
  children,
}: {
  readonly id: string;
  readonly term: string;
  readonly definition: string;
  readonly children?: ReactNode;
}) {
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        className="cursor-help border-b border-dotted border-current bg-transparent p-0 font-inherit text-inherit"
        title={`${term}: ${definition}`}
      >
        {children}
      </button>
      <span
        id={id}
        popover="auto"
        role="note"
        className="m-auto max-w-sm rounded-lg border bg-popover p-4 text-sm text-popover-foreground shadow-lg"
      >
        <strong className="block">{term}</strong>
        {definition}
      </span>
    </>
  );
}

/** Wide tables scroll sideways inside the article instead of stretching the page on phones. */
export function Table(props: ComponentProps<'table'>) {
  return (
    <div className="my-6 w-full overflow-x-auto">
      <table {...props} className="my-0" />
    </div>
  );
}

export function Anchor(props: ComponentProps<'a'>) {
  const external = typeof props.href === 'string' && /^https?:\/\//.test(props.href);
  return <a {...props} {...(external ? { rel: 'noopener', target: '_blank' } : {})} />;
}

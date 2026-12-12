import { Fragment, type ReactNode } from 'react';

const EMOJI_STRIP_RE = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/gu;
const TEMPLATE_LEAK_RE = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;
const SAFE_HREF_PREFIXES = ['http://', 'https://', '/', '#', 'mailto:'] as const;

export function isSafeHref(href: string): boolean {
  const normalized = href.trim().toLowerCase();
  if (normalized.startsWith('//')) return false;
  return SAFE_HREF_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

/**
 * Ensure rendered documentation never leaks raw template placeholders or emojis.
 */
export function sanitizeDocText(input: string): string {
  return input
    .replace(EMOJI_STRIP_RE, '')
    .replace(TEMPLATE_LEAK_RE, '[$1]');
}

function renderInline(text: string): ReactNode[] {
  const clean = sanitizeDocText(text);
  const tokens: ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(clean)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(<Fragment key={key++}>{clean.slice(lastIndex, match.index)}</Fragment>);
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key++}
          className="break-words rounded border border-[var(--border-hairline)] bg-[var(--surface-muted)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--text-primary)]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-semibold text-[var(--text-primary)]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (!isSafeHref(href)) {
          tokens.push(<Fragment key={key++}>{label}</Fragment>);
        } else {
          const isExternal = href.startsWith('http://') || href.startsWith('https://');
          tokens.push(
            <a
              key={key++}
              href={href}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              className="inline-flex min-h-11 items-center underline decoration-[var(--brand-primary)] underline-offset-4 hover:text-[var(--brand-primary)]"
            >
              {label}
            </a>
          );
        }
      } else {
        tokens.push(<Fragment key={key++}>{token}</Fragment>);
      }
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < clean.length) {
    tokens.push(<Fragment key={key++}>{clean.slice(lastIndex)}</Fragment>);
  }

  return tokens;
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  return /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(line.trim());
}

export interface MarkdownHeading {
  id: string;
  text: string;
  level: number;
}

function stripInlineMarkdown(text: string): string {
  return sanitizeDocText(text)
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
}

function nextHeadingId(rawText: string, seen: Map<string, number>): string {
  const base = stripInlineMarkdown(rawText)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]+/g, '')
    .trim()
    .replace(/\s+/g, '-') || 'section';
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

export function extractMarkdownHeadings(content: string): MarkdownHeading[] {
  const lines = sanitizeDocText(content).split(/\r?\n/);
  const seen = new Map<string, number>();
  const headings: MarkdownHeading[] = [];
  let inCode = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const match = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (!match) continue;
    const level = match[1].length;
    const id = nextHeadingId(match[2], seen);
    if (level === 2 || level === 3) {
      headings.push({
        id,
        text: stripInlineMarkdown(match[2]),
        level,
      });
    }
  }
  return headings;
}

export function MarkdownReader({ content }: { content: string }) {
  const lines = sanitizeDocText(content).split(/\r?\n/);
  const seenHeadings = new Map<string, number>();
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed === '---' || trimmed === '***') {
      blocks.push(<hr key={blockKey++} className="my-6 border-[var(--border-hairline)]" />);
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <div
          key={blockKey++}
          className="min-w-0 max-w-full overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]"
        >
          {lang && (
            <div className="border-b border-[var(--border-hairline)] px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {lang}
            </div>
          )}
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
            <code>{codeLines.join('\n')}</code>
          </pre>
        </div>
      );
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingId = nextHeadingId(headingMatch[2], seenHeadings);
      const headingText = renderInline(headingMatch[2]);
      if (level === 1) {
        blocks.push(
          <h1
            key={blockKey++}
            id={headingId}
            className="scroll-mt-24 font-site-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
          >
            {headingText}
          </h1>
        );
      } else if (level === 2) {
        blocks.push(
          <h2
            key={blockKey++}
            id={headingId}
            className="scroll-mt-24 pt-4 font-site-display text-xl font-semibold tracking-tight text-[var(--text-primary)]"
          >
            {headingText}
          </h2>
        );
      } else if (level === 3) {
        blocks.push(
          <h3
            key={blockKey++}
            id={headingId}
            className="scroll-mt-24 pt-2 font-site-display text-base font-semibold text-[var(--text-primary)]"
          >
            {headingText}
          </h3>
        );
      } else if (level === 4) {
        blocks.push(
          <h4
            key={blockKey++}
            id={headingId}
            className="scroll-mt-24 pt-2 font-site-display text-sm font-semibold text-[var(--text-primary)]"
          >
            {headingText}
          </h4>
        );
      } else if (level === 5) {
        blocks.push(
          <h5
            key={blockKey++}
            id={headingId}
            className="scroll-mt-24 pt-1 font-site-display text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]"
          >
            {headingText}
          </h5>
        );
      } else {
        blocks.push(
          <h6
            key={blockKey++}
            id={headingId}
            className="scroll-mt-24 pt-1 font-site-display text-xs font-semibold text-[var(--text-muted)]"
          >
            {headingText}
          </h6>
        );
      }
      i += 1;
      continue;
    }

    if (trimmed.startsWith('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div
          key={blockKey++}
          className="min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]"
        >
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--surface-muted)]">
                {headers.map((header, idx) => (
                  <th
                    key={idx}
                    className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]"
                  >
                    {renderInline(header)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className="border-b border-[var(--border-hairline)] last:border-b-0"
                >
                  {headers.map((_, colIdx) => (
                    <td
                      key={colIdx}
                      className="px-4 py-3 align-top leading-relaxed text-[var(--text-muted)]"
                    >
                      {renderInline(row[colIdx] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={blockKey++}
          className="border-l-2 border-[var(--brand-primary)] bg-[var(--surface-elevated)] px-4 py-3 text-sm leading-relaxed text-[var(--text-muted)]"
        >
          {renderInline(quoteLines.join(' '))}
        </blockquote>
      );
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={blockKey++} className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-muted)]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={blockKey++} className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-muted)]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length) {
      const current = lines[i].trim();
      if (
        paraLines.length > 0 &&
        (current === '' ||
          /^(#{1,6})\s+/.test(current) ||
          current.startsWith('```') ||
          (current.startsWith('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) ||
          current.startsWith('> ') ||
          /^[-*]\s+/.test(current) ||
          /^\d+\.\s+/.test(current) ||
          current === '---' ||
          current === '***')
      ) {
        break;
      }
      paraLines.push(current);
      i += 1;
    }
    blocks.push(
      <p key={blockKey++} className="text-sm leading-[1.85] text-[var(--text-muted)]">
        {renderInline(paraLines.join(' '))}
      </p>
    );
  }

  return <div className="space-y-4">{blocks}</div>;
}

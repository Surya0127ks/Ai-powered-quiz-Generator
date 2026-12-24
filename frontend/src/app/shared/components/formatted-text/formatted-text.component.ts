import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

interface InlineToken {
  kind: 'text' | 'inline-code';
  value: string;
}

interface TextSegment {
  kind: 'prose' | 'code';
  language?: string;
  code?: string;
  tokens?: InlineToken[];
}

const CODE_LINE_PATTERNS: RegExp[] = [
  /^\s{2,}\S/,
  /^\t+\S/,
  /;\s*$/,
  /[{}]\s*$/,
  /^(?:#include|import\s+\S|from\s+\S+\s+import|using\s+[A-Z]|package\s+[a-z])/i,
  /^(?:def|class|function|async\s+function|const|let|var|int|float|double|char|bool|void|public|private|protected|static|return|print|printf|console\.log|cout|cin|System\.out|SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|for|while|elif|switch|try|catch|except)\b/,
  /^(?:if|else\s+if)\s*\(/
];

const PROSE_LIST_PREFIX = /^(?:\d+[.)]\s+|[ivxIVX]+[.)]\s+|[A-Da-d][.)]\s+|Statement\s+\d|Option\s+[A-D]|Question\s+\d|[-*•]\s+)/;

@Component({
  selector: 'app-formatted-text',
  standalone: true,
  imports: [CommonModule],
  template: `
    @for (seg of segments(); track $index) {
      @if (seg.kind === 'code') {
        <div class="ft-code-card" [class.compact]="variant() === 'option'">
          @if (variant() !== 'option' || seg.language) {
            <div class="ft-code-header">
              <span class="ft-code-lang">{{ formatLanguage(seg.language) }}</span>
            </div>
          }
          <pre class="ft-code-pre"><code>{{ seg.code }}</code></pre>
        </div>
      } @else {
        <div
          class="ft-prose"
          [class.ft-variant-question]="variant() === 'question'"
          [class.ft-variant-option]="variant() === 'option'"
        >
          @for (tok of seg.tokens; track $index) {
            @if (tok.kind === 'inline-code') {
              <code class="ft-inline-code">{{ tok.value }}</code>
            } @else {
              <span>{{ tok.value }}</span>
            }
          }
        </div>
      }
    }
  `,
  styles: [`
    :host {
      display: block;
      min-width: 0;
      max-width: 100%;
    }
    .ft-prose {
      white-space: pre-line;
      overflow-wrap: anywhere;
      word-break: break-word;
      margin: 0;
      line-height: 1.55;
      color: inherit;
    }
    .ft-variant-question {
      font-family: var(--font-heading);
      font-size: 1.125rem;
      font-weight: 600;
      line-height: 1.55;
      color: var(--text-heading);
    }
    .ft-variant-option {
      font-family: var(--font-body);
      font-size: 0.96875rem;
      font-weight: 500;
      line-height: 1.48;
      color: var(--text-heading);
    }
    .ft-inline-code {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, monospace);
      font-size: 0.86em;
      font-weight: 500;
      padding: 0.1em 0.4em;
      border-radius: 5px;
      background: var(--bg-subtle, #f1f5f9);
      border: 1px solid var(--border-hairline, rgba(15, 23, 42, 0.12));
      color: var(--text-heading, inherit);
      overflow-wrap: anywhere;
    }
    .ft-code-card {
      margin: 0.55rem 0;
      background: #141923;
      color: #e6edf7;
      border: 1px solid rgba(148, 163, 184, 0.24);
      border-radius: 8px;
      overflow: hidden;
      max-width: 100%;
      text-align: left;
    }
    .ft-code-card.compact {
      margin: 0.25rem 0;
    }
    .ft-code-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.32rem 0.8rem;
      background: rgba(255, 255, 255, 0.045);
      border-bottom: 1px solid rgba(148, 163, 184, 0.16);
    }
    .ft-code-lang {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, monospace);
      font-size: 0.7rem;
      font-weight: 500;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: #94a3b8;
    }
    .ft-code-pre {
      margin: 0;
      padding: 0.85rem 1rem;
      overflow-x: auto;
      max-width: 100%;
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, monospace);
      font-size: 0.84rem;
      line-height: 1.55;
      tab-size: 4;
      white-space: pre;
      color: #e6edf7;
      -webkit-overflow-scrolling: touch;
    }
    .ft-code-card.compact .ft-code-pre {
      padding: 0.55rem 0.75rem;
      font-size: 0.8rem;
      line-height: 1.45;
    }
    @media (max-width: 600px) {
      .ft-variant-question {
        font-size: 0.98rem;
        line-height: 1.5;
      }
      .ft-variant-option {
        font-size: 0.9rem;
      }
      .ft-code-pre {
        padding: 0.7rem 0.8rem;
        font-size: 0.78rem;
      }
    }
  `]
})
export class FormattedTextComponent {
  readonly text = input<string | null | undefined>('');
  readonly variant = input<'question' | 'option' | 'prose'>('prose');

  readonly segments = computed<TextSegment[]>(() => {
    const raw = (this.text() ?? '').replace(/\r\n/g, '\n').trim();
    if (!raw) return [];
    return parseFormattedSegments(raw);
  });

  formatLanguage(lang?: string): string {
    const cleaned = (lang ?? '').trim();
    return cleaned || 'Code';
  }
}

function parseFormattedSegments(raw: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const fenceRegex = /```([a-zA-Z0-9_+#.-]*)(?:[ \t]*\n([\s\S]*?)|[ \t]+([^\n]+?))```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      pushPlainOrUnfencedSegments(raw.slice(lastIndex, match.index), segments);
    }

    const language = match[1] || '';
    const codeBody = (match[2] ?? match[3] ?? '').replace(/^\n+|\n+$/g, '');
    if (codeBody) {
      segments.push({ kind: 'code', language, code: dedentBlock(codeBody) });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < raw.length) {
    pushPlainOrUnfencedSegments(raw.slice(lastIndex), segments);
  }

  return segments;
}

function pushPlainOrUnfencedSegments(chunk: string, out: TextSegment[]): void {
  const trimmedChunk = chunk.replace(/^\n+|\n+$/g, '');
  if (!trimmedChunk) return;

  const lines = trimmedChunk.split('\n');
  if (lines.length < 2) {
    out.push({ kind: 'prose', tokens: tokenizeInlineCode(trimmedChunk) });
    return;
  }

  let i = 0;
  let proseBuffer: string[] = [];

  const flushProse = () => {
    const joined = proseBuffer.join('\n').trim();
    if (joined) {
      out.push({ kind: 'prose', tokens: tokenizeInlineCode(joined) });
    }
    proseBuffer = [];
  };

  while (i < lines.length) {
    if (isCodeLikeLine(lines[i])) {
      let j = i;
      let nonEmptyCodeLines = 0;
      while (j < lines.length && (isCodeLikeLine(lines[j]) || (lines[j].trim() === '' && j + 1 < lines.length && isCodeLikeLine(lines[j + 1])))) {
        if (lines[j].trim() !== '') nonEmptyCodeLines++;
        j++;
      }

      if (nonEmptyCodeLines >= 2) {
        flushProse();
        out.push({ kind: 'code', language: '', code: dedentBlock(lines.slice(i, j).join('\n').trimEnd()) });
        i = j;
        continue;
      }
    }

    proseBuffer.push(lines[i]);
    i++;
  }

  flushProse();
}

function isCodeLikeLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || PROSE_LIST_PREFIX.test(trimmed)) {
    return false;
  }
  return CODE_LINE_PATTERNS.some(pattern => pattern.test(line));
}

function dedentBlock(code: string): string {
  const lines = code.split('\n');
  const indents = lines
    .filter(l => l.trim().length > 0)
    .map(l => l.match(/^[ \t]*/)?.[0].length ?? 0);
  const minIndent = indents.length > 0 ? Math.min(...indents) : 0;
  if (minIndent === 0) return code;
  return lines.map(l => l.slice(Math.min(minIndent, l.length))).join('\n');
}

function tokenizeInlineCode(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const inlineRegex = /`([^`\n]+)`/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = inlineRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      tokens.push({ kind: 'text', value: text.slice(lastIdx, match.index) });
    }
    tokens.push({ kind: 'inline-code', value: match[1] });
    lastIdx = match.index + match[0].length;
  }

  if (lastIdx < text.length) {
    tokens.push({ kind: 'text', value: text.slice(lastIdx) });
  }

  return tokens;
}

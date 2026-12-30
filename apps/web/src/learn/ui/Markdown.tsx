import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Code } from './Code';

/**
 * 학습 글에 쓰는 만큼만 아는 작은 마크다운입니다.
 * HTML 문자열을 꽂지 않고 React 요소로 만들기 때문에 XSS 걱정이 없습니다.
 */
export function Markdown({ text }: { text: string }) {
  return <>{toBlocks(text).map((block, i) => renderBlock(block, i))}</>;
}

function toBlocks(text: string): string[] {
  // 코드 블록 안의 빈 줄에서는 나누지 않습니다.
  return text
    .split(/(^```[\s\S]*?^```$)/m)
    .flatMap((part) => (part.startsWith('```') ? [part] : part.split(/\n{2,}/)))
    .map((b) => b.trim())
    .filter(Boolean);
}

function renderBlock(block: string, key: number): ReactNode {
  if (block.startsWith('```')) {
    const [first = '', ...rest] = block.split('\n');
    return (
      <Code key={key} code={rest.slice(0, -1).join('\n')} language={first.slice(3) || 'tsx'} />
    );
  }
  if (block.startsWith('### ')) return <h3 key={key}>{inline(block.slice(4))}</h3>;
  const lines = block.split('\n');
  if (lines.every((l) => l.startsWith('- '))) {
    return (
      <ul key={key}>
        {lines.map((l, i) => (
          <li key={i}>{inline(l.slice(2))}</li>
        ))}
      </ul>
    );
  }
  if (lines.every((l) => /^\d+\. /.test(l))) {
    return (
      <ol key={key}>
        {lines.map((l, i) => (
          <li key={i}>{inline(l.replace(/^\d+\. /, ''))}</li>
        ))}
      </ol>
    );
  }
  if (lines.every((l) => l.startsWith('|'))) return <Table key={key} lines={lines} />;
  return <p key={key}>{inline(lines.join(' '))}</p>;
}

function Table({ lines }: { lines: string[] }) {
  const rows = lines.filter((l) => !/^\|[\s|:-]+\|$/.test(l)).map((l) => l.slice(1, -1).split('|'));
  const [head = [], ...body] = rows;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {head.map((cell, i) => (
              <th key={i}>{inline(cell.trim())}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{inline(cell.trim())}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith('**')) return <strong key={i}>{inline(part.slice(2, -2))}</strong>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!link) return part;
    const [, label, href = '/'] = link;
    return href.startsWith('/') ? (
      <Link key={i} to={href}>
        {label}
      </Link>
    ) : (
      <a key={i} href={href} target="_blank" rel="noreferrer">
        {label}
      </a>
    );
  });
}

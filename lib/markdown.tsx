// Minimal Markdown renderer for news posts: headings, paragraphs, lists,
// blockquotes, images, links, **bold**, *italic* and `code`. Renders React
// elements (no raw HTML), so post content can't inject markup.
import type { ReactNode } from "react";

function safeHref(href: string) {
  return /^(https?:|mailto:|tel:|\/|#)/i.test(href) ? href : "#";
}

function inline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(`([^`]+)`)|(\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyPrefix}-${i++}`;
    if (m[2]) out.push(<strong key={key}>{m[2]}</strong>);
    else if (m[4]) out.push(<em key={key}>{m[4]}</em>);
    else if (m[6]) out.push(<code key={key}>{m[6]}</code>);
    else if (m[8])
      out.push(
        <a key={key} href={safeHref(m[9])}>
          {m[8]}
        </a>,
      );
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  const blocks = source.trim().split(/\r?\n\s*\r?\n/);
  return (
    <>
      {blocks.map((block, b) => {
        const key = `b${b}`;
        const lines = block.split(/\r?\n/);
        const heading = /^(#{1,4})\s+(.*)$/.exec(block);
        if (heading && lines.length === 1) {
          const level = Math.min(heading[1].length + 1, 4);
          const Tag = `h${level}` as "h2" | "h3" | "h4";
          return <Tag key={key}>{inline(heading[2], key)}</Tag>;
        }
        const image = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(block.trim());
        if (image) {
          // eslint-disable-next-line @next/next/no-img-element
          return <img key={key} src={safeHref(image[2])} alt={image[1]} />;
        }
        if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
          return (
            <ul key={key}>
              {lines.map((l, i) => (
                <li key={i}>{inline(l.replace(/^\s*[-*]\s+/, ""), `${key}-${i}`)}</li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\s*\d+\.\s+/.test(l))) {
          return (
            <ol key={key}>
              {lines.map((l, i) => (
                <li key={i}>{inline(l.replace(/^\s*\d+\.\s+/, ""), `${key}-${i}`)}</li>
              ))}
            </ol>
          );
        }
        if (lines.every((l) => l.startsWith(">"))) {
          return (
            <blockquote key={key}>
              {inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "), key)}
            </blockquote>
          );
        }
        return <p key={key}>{inline(lines.join(" "), key)}</p>;
      })}
    </>
  );
}

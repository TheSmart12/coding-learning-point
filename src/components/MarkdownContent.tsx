import React from 'react';

export function MarkdownContent({ content }: { content: string }) {
  const blocks = (content || '').replace(/\r\n/g, '\n').split(/\n{2,}/);

  return (
    <div className="prose prose-invert prose-slate max-w-none prose-headings:font-bold prose-a:text-sky-400">
      {blocks.map((block, index) => {
        const value = block.trim();

        if (!value) return null;

        if (value.startsWith('```')) {
          const lines = value.split('\n');
          const code = lines.slice(
            1,
            lines[lines.length - 1]?.startsWith('```') ? -1 : undefined
          ).join('\n');

          return (
            <pre key={index} className="overflow-x-auto rounded-xl bg-slate-950 border border-slate-800 p-4 text-sm">
              <code>{code}</code>
            </pre>
          );
        }

        const heading = value.match(/^(#{1,6})\s+(.+)$/);

        if (heading) {
          const Tag = `h${heading[1].length}` as React.ElementType;
          return <Tag key={index} className="text-white">{inline(heading[2])}</Tag>;
        }

        if (/^[-*]\s/m.test(value)) {
          return (
            <ul key={index} className="list-disc pl-6">
              {value.split('\n').map((line, i) => (
                <li key={i}>{inline(line.replace(/^[-*]\s+/, ''))}</li>
              ))}
            </ul>
          );
        }

        if (/^\d+\.\s/m.test(value)) {
          return (
            <ol key={index} className="list-decimal pl-6">
              {value.split('\n').map((line, i) => (
                <li key={i}>{inline(line.replace(/^\d+\.\s+/, ''))}</li>
              ))}
            </ol>
          );
        }

        return <p key={index} className="leading-7 text-slate-300">{inline(value)}</p>;
      })}
    </div>
  );
}

function inline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);

  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : part.startsWith('`') && part.endsWith('`') ? (
      <code key={i} className="rounded bg-slate-800 px-1.5 py-0.5 text-sky-300">{part.slice(1, -1)}</code>
    ) : part.startsWith('*') && part.endsWith('*') ? (
      <em key={i}>{part.slice(1, -1)}</em>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

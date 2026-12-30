// ─── GuideText ────────────────────────────────────────────────────────────────
// Draws what guideMarkdown.ts read. Text only ever becomes React elements, so
// markup in a reply shows as it was written. A link keeps its address only if the
// guide may offer it; otherwise its words stay.

import { Fragment, memo, type ReactNode } from "react";
import { getLinkProps } from "./guideLinks";
import type { Block, Inline, Reply } from "./guideMarkdown";
import { bringConversation } from "./guideReturn";

function draw(nodes: Inline[]): ReactNode {
  return nodes.map((node, index) => {
    if (typeof node === "string") return <Fragment key={index}>{node}</Fragment>;
    switch (node.type) {
      case "strong":
        return <strong key={index} className="font-semibold">{draw(node.children)}</strong>;
      case "em":
        return <em key={index}>{draw(node.children)}</em>;
      case "code":
        return <code key={index} className="font-mono text-[0.92em]">{node.text}</code>;
      case "link":
        return (
          <a
            key={index}
            {...getLinkProps(node.url)}
            onClick={bringConversation}
            className="rounded-sm underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {draw(node.children)}
          </a>
        );
    }
  });
}

/** While a reply arrives, only its last block changes, so only that is drawn again. */
const BlockText = memo(function BlockText({ block }: { block: Block }) {
  if (block.type === "rule") return <hr className="border-glass-edge" />;

  if (block.type === "list") {
    const items = block.runs.map(({ nodes }, i) => <li key={i}>{draw(nodes)}</li>);
    return block.first === null ? (
      <ul className="list-disc space-y-1 pl-4">{items}</ul>
    ) : (
      <ol start={block.first} className="list-decimal space-y-1 pl-5">{items}</ol>
    );
  }

  if (block.type === "table") {
    const [heading, ...rows] = block.rows;
    return (
      <div tabIndex={0} role="group" aria-label="Table" className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
        {/* Columns of a set width, so they don't shift as rows arrive. Three fit in a reply. */}
        <table className="table-fixed text-left" style={{ width: `max(19.3em, ${block.columns * 6.4}em)` }}>
          <thead>
            <tr>
              {/* All of them from the start, because they set the widths. */}
              {Array.from({ length: block.columns }, (_, i) => (
                <th key={i} className="border-b border-glass-edge py-1 pr-3 align-top font-semibold">{draw(heading[i]?.nodes ?? [])}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map(({ nodes }, j) => (
                  <td key={j} className="py-1 pr-3 align-top">{draw(nodes)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const words = draw(block.runs[0].nodes);
  switch (block.type) {
    case "code":
      return <pre className="whitespace-pre-wrap font-mono text-[0.92em]">{words}</pre>;
    case "quote":
      return (
        <blockquote className="whitespace-pre-line border-l-2 border-glass-edge pl-2.5">{words}</blockquote>
      );
    default:
      return (
        <p className={`whitespace-pre-line ${block.type === "heading" ? "font-semibold" : ""}`}>{words}</p>
      );
  }
});

export default function GuideText({ reply }: { reply: Reply }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 [overflow-wrap:anywhere]">
      {reply.blocks.map((block, index) => (
        <BlockText key={index} block={block} />
      ))}
    </div>
  );
}

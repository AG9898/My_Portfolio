// ─── GuideText ────────────────────────────────────────────────────────────────
// Draws the simple Markdown that replies use: paragraphs, lists, quotes, tables,
// bold, italic, code and links. Text only ever becomes React elements, so markup in a reply
// shows as it was written. A link keeps its address only if the guide may offer
// it; otherwise its words stay.

import { Fragment, type ReactNode } from "react";
import { getAllowedUrl, getLinkProps } from "./guideLinks";

type Block =
  | { type: "paragraph" | "heading" | "code" | "quote"; text: string }
  | { type: "rule" }
  /** The first row is the heading. */
  | { type: "table"; rows: string[][] }
  | { type: "list"; start: number | null; items: string[] };

type Inline =
  | string
  | { type: "strong" | "em"; children: Inline[] }
  | { type: "code"; text: string }
  | { type: "link"; url: string; children: Inline[] };

const LIST_ITEM = /^\s*(?:[-*+•]|(\d{1,3})[.)])\s+(.*)$/;

const RULE = /^\s*([-*_])(?:\s*\1){2,}\s*$/;
/** The line under a table's heading. */
const TABLE_RULE = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)+\|?\s*$/;

/** A bar in the text of a cell is written \|. */
const readCells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .replace(/\\\|/g, "\0")
    .split("|")
    .map((cell) => cell.replace(/\0/g, "|").trim());

function readBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let open: Block | null = null;
  const start = (block: Block) => {
    blocks.push(block);
    open = block;
  };

  const lines = source.split(/\r?\n/);
  for (const [index, line] of lines.entries()) {
    const current = open as Block | null;
    const isFence = /^\s*```/.test(line);
    if (current?.type === "code") {
      if (isFence) open = null;
      else current.text += `${current.text && "\n"}${line}`;
      continue;
    }
    const item = LIST_ITEM.exec(line);
    const quote = /^\s*>\s?(.*)$/.exec(line);
    const heading = /^#{1,6}\s+(.*)$/.exec(line);
    if (isFence) {
      start({ type: "code", text: "" });
    } else if (!line.trim()) {
      open = null;
    } else if (heading) {
      start({ type: "heading", text: heading[1].replace(/\*\*/g, "") });
      open = null;
    } else if (current?.type === "table") {
      if (!TABLE_RULE.test(line)) current.rows.push(readCells(line));
    } else if (line.includes("|") && TABLE_RULE.test(lines[index + 1] ?? "")) {
      start({ type: "table", rows: [readCells(line)] });
    } else if (RULE.test(line)) {
      start({ type: "rule" });
      open = null;
    } else if (quote) {
      if (current?.type === "quote") current.text += `\n${quote[1]}`;
      else start({ type: "quote", text: quote[1] });
    } else if (item) {
      const number = item[1] ? Number(item[1]) : null;
      if (current?.type === "list" && (current.start === null) === (number === null)) {
        current.items.push(item[2]);
      } else {
        start({ type: "list", start: number, items: [item[2]] });
      }
    } else if (current?.type === "list") {
      current.items[current.items.length - 1] += ` ${line.trim()}`;
    } else if (current?.type === "paragraph" || current?.type === "quote") {
      current.text += `\n${line}`;
    } else {
      start({ type: "paragraph", text: line });
    }
  }
  return blocks;
}

const INLINE =
  /\\([!-/:-@[-`{-~])|`([^`]+)`|\*\*([\s\S]+?)\*\*|\*([^\s*](?:[^*]*[^\s*])?)\*|\[([^[\]]+)\]\(([^()\s]+)\)/;

function readInline(source: string): Inline[] {
  const nodes: Inline[] = [];
  let rest = source;
  for (let match = INLINE.exec(rest); match; match = INLINE.exec(rest)) {
    const [whole, escaped, code, strong, em, words, address] = match;
    nodes.push(rest.slice(0, match.index));
    if (escaped) nodes.push(escaped);
    else if (code) nodes.push({ type: "code", text: code });
    else if (strong) nodes.push({ type: "strong", children: readInline(strong) });
    else if (em) nodes.push({ type: "em", children: readInline(em) });
    else {
      const url = getAllowedUrl(address);
      const children = readInline(words);
      if (url) nodes.push({ type: "link", url, children });
      else nodes.push(...children);
    }
    rest = rest.slice(match.index + whole.length);
  }
  return [...nodes, rest].filter((node) => node !== "");
}

/** Ends what the last words of an unfinished reply leave open, so marks don't flash by. */
function closeMarks(source: string): string {
  const text = source.replace(/\[([^\][]*)(?:\](?:\([^()]*)?)?$/, "$1").replace(/[*`]+$/, "");
  const last = text.slice(text.lastIndexOf("\n") + 1);
  if ((last.match(/`/g)?.length ?? 0) % 2 === 1) return `${text}\``;
  return (last.match(/\*\*/g)?.length ?? 0) % 2 === 1 ? `${text.trimEnd()}**` : text;
}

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
            className="rounded-sm underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {draw(node.children)}
          </a>
        );
    }
  });
}

/** `isWriting` is for a reply that is still arriving. */
export default function GuideText({ text, isWriting = false }: { text: string; isWriting?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 [overflow-wrap:anywhere]">
      {readBlocks(isWriting ? closeMarks(text) : text).map((block, index) => {
        if (block.type === "list") {
          const items = block.items.map((item, i) => <li key={i}>{draw(readInline(item))}</li>);
          return block.start === null ? (
            <ul key={index} className="list-disc space-y-1 pl-4">{items}</ul>
          ) : (
            <ol key={index} start={block.start} className="list-decimal space-y-1 pl-5">{items}</ol>
          );
        }
        if (block.type === "code") {
          return (
            <pre key={index} className="whitespace-pre-wrap font-mono text-[0.92em]">{block.text}</pre>
          );
        }
        if (block.type === "rule") return <hr key={index} className="border-glass-edge" />;
        if (block.type === "table") {
          const [heading, ...rows] = block.rows;
          return (
            <div key={index} tabIndex={0} role="group" aria-label="Table" className="overflow-x-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
              <table className="text-left [overflow-wrap:normal]">
                <thead>
                  <tr>
                    {heading.map((cell, i) => (
                      <th key={i} className="border-b border-glass-edge py-1 pr-3 font-semibold">{draw(readInline(cell))}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      {row.map((cell, j) => (
                        <td key={j} className="py-1 pr-3 align-top">{draw(readInline(cell))}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (block.type === "quote") {
          return (
            <blockquote key={index} className="whitespace-pre-line border-l-2 border-glass-edge pl-2.5">
              {draw(readInline(block.text))}
            </blockquote>
          );
        }
        return (
          <p
            key={index}
            className={`whitespace-pre-line ${block.type === "heading" ? "font-semibold" : ""}`}
          >
            {draw(readInline(block.text))}
          </p>
        );
      })}
    </div>
  );
}

const getWords = (nodes: Inline[]): string =>
  nodes
    .map((node) => {
      if (typeof node === "string") return node;
      return node.type === "code" ? node.text : getWords(node.children);
    })
    .join("");

/** The same words without their marks, for the live region. */
export function toPlainText(source: string): string {
  return readBlocks(source)
    .flatMap((block) => {
      if (block.type === "code") return [block.text];
      const words = (text: string) => getWords(readInline(text));
      if (block.type === "rule") return [];
      if (block.type === "table") return block.rows.map((row) => row.map(words).join(", "));
      return (block.type === "list" ? block.items : [block.text]).map(words);
    })
    .join("\n");
}

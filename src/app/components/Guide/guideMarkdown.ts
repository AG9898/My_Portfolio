// ─── Guide Markdown ───────────────────────────────────────────────────────────
// Reads the simple Markdown that replies use, and cuts it to the part to show.
// A reply that is still arriving never shows a mark that isn't resolved yet, and
// what it shows so far doesn't change when more comes.

import { getAllowedUrl } from "./guideLinks";

export type Inline =
  | string
  | { type: "strong" | "em"; children: Inline[] }
  | { type: "code"; text: string }
  | { type: "link"; url: string; children: Inline[] };

/** A stretch of words: a paragraph, an item or a cell. */
export interface Run {
  /** Where it begins in the reply's words. */
  start: number;
  nodes: Inline[];
}

export type Block =
  | { type: "paragraph" | "heading" | "code" | "quote"; runs: Run[] }
  | { type: "rule"; runs: Run[] }
  /** `first` is the number of the first item, or null for bullets. */
  | { type: "list"; first: number | null; runs: Run[] }
  /** The first row is the heading. `columns` counts all of them, also in a table that is cut. */
  | { type: "table"; columns: number; rows: Run[][]; runs: Run[] };

export interface Reply {
  blocks: Block[];
  /** Everything there is to read, without marks. The runs are a line each. */
  words: string;
}

// ── Lines ────────────────────────────────────────────────────────────────────

type Draft =
  | { type: "paragraph" | "heading" | "code" | "quote"; text: string }
  | { type: "rule" }
  | { type: "table"; rows: string[][] }
  | { type: "list"; first: number | null; items: string[] };

const LIST_ITEM = /^\s*(?:[-*+•]|(\d{1,3})[.)])\s+(.*)$/;

const RULE = /^\s*([-*_])(?:\s*\1){2,}\s*$/;
/** The line under a table's heading. */
const TABLE_RULE = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)+\|?\s*$/;

/**
 * An unfinished line that is only marks, or could still become them: a heading, a
 * bullet, a number, a quote, a rule, a fence with its language, or a row.
 */
const UNDECIDED = /^\s*(?:#{1,6}|[-+•]|\d{1,3}[.)]?|>|([-*_])(?:\s*\1)*|`{1,2}|```.*|\|)?\s*$/;

/** A bar in the text of a cell is written \|. */
const readCells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .replace(/\\\|/g, "\0")
    .split("|")
    .map((cell) => cell.replace(/\0/g, "|").trim());

function readLines(source: string, isUnfinished: boolean): Draft[] {
  const drafts: Draft[] = [];
  let open: Draft | null = null;
  const start = (draft: Draft) => {
    drafts.push(draft);
    open = draft;
  };

  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  for (const [index, line] of lines.entries()) {
    const next: string | undefined = lines[index + 1];
    if (isUnfinished && next === undefined && UNDECIDED.test(line)) break;

    const current = open as Draft | null;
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
    } else if (line.includes("|") && TABLE_RULE.test(next ?? "")) {
      start({ type: "table", rows: [readCells(line)] });
    } else if (isUnfinished && /^\s*\|/.test(line) && isStartOfTableRule(lines, index + 1)) {
      // It could be the heading of a table, which the next line decides.
      break;
    } else if (RULE.test(line)) {
      start({ type: "rule" });
      open = null;
    } else if (quote) {
      if (current?.type === "quote") current.text += `\n${quote[1]}`;
      else start({ type: "quote", text: quote[1] });
    } else if (item) {
      const number = item[1] ? Number(item[1]) : null;
      if (current?.type === "list" && (current.first === null) === (number === null)) {
        current.items.push(item[2]);
      } else {
        start({ type: "list", first: number, items: [item[2]] });
      }
    } else if (current?.type === "list") {
      current.items[current.items.length - 1] += ` ${line.trim()}`;
    } else if (current?.type === "paragraph" || current?.type === "quote") {
      current.text += `\n${line}`;
    } else {
      start({ type: "paragraph", text: line });
    }
  }
  return drafts;
}

/** Nothing has arrived there yet, or only the beginning of the line. */
const isStartOfTableRule = (lines: string[], index: number) =>
  index >= lines.length || (index === lines.length - 1 && /^[\s|:-]*$/.test(lines[index]));

// ── Words ────────────────────────────────────────────────────────────────────

const INLINE =
  /\\([!-/:-@[-`{-~])|`([^`]+)`|\*\*([\s\S]+?)\*\*(?!\*)|\*([^\s*](?:[^*]*[^\s*\\])?)\*|\[([^[\]]+)\]\(([^()\s]+)\)/;

const OPENING = /\*\*(?=\S)|\*(?=[^\s*])|`|\[/g;
/** Longer than this without its end, it isn't a link. */
const LONGEST_LINK = 300;

/**
 * With `isUnfinished`, bold, italic and code that haven't ended yet go on to the
 * end, and a link waits until it is complete.
 */
function readInline(source: string, isUnfinished = false): Inline[] {
  const nodes: Inline[] = [];
  let rest = source;
  for (let match = INLINE.exec(rest); match; match = INLINE.exec(rest)) {
    const open = isUnfinished && readOpen(rest, match.index);
    if (open) return [...nodes, ...open].filter((node) => node !== "");

    const [whole, escaped, code, strong, em, words, address] = match;
    if (em && /\w$/.test(rest.slice(0, match.index))) {
      // As in 2*3*4.
      nodes.push(rest.slice(0, match.index + 1));
      rest = rest.slice(match.index + 1);
      continue;
    }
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
  const open = isUnfinished && readOpen(rest, rest.length);
  return [...nodes, ...(open || [rest])].filter((node) => node !== "");
}

/** The text from its first mark without an end, if there is one before `limit`. */
function readOpen(text: string, limit: number): Inline[] | null {
  for (const { 0: mark, index } of text.slice(0, limit).matchAll(OPENING)) {
    const before = text.slice(0, index);
    const after = text.slice(index + mark.length);
    switch (mark) {
      case "[":
        if (after.length > LONGEST_LINK || !/^[^[\]]*(?:\](?:\([^()\s]*)?)?$/.test(after)) continue;
        return [before];
      case "`":
        return [before, { type: "code", text: after }];
      case "**":
        return [before, { type: "strong", children: readInline(after, true) }];
      default:
        if (/[\w*]$/.test(before)) continue;
        return [before, { type: "em", children: readInline(after, true) }];
    }
  }
  return null;
}

const getWords = (nodes: Inline[]): string =>
  nodes
    .map((node) => {
      if (typeof node === "string") return node;
      return node.type === "code" ? node.text : getWords(node.children);
    })
    .join("");

// ── Replies ──────────────────────────────────────────────────────────────────

/** `isUnfinished` is for a reply that is still arriving, or that was cut off. */
export function readReply(source: string, isUnfinished = false): Reply {
  let words = "";
  let isFirst = true;
  const drafts = readLines(source, isUnfinished);

  const blocks = drafts.map((draft, index): Block => {
    const isLast = isUnfinished && index === drafts.length - 1;
    const read = (text: string, isEnd: boolean): Run => {
      if (!isFirst) words += "\n";
      isFirst = false;
      const start = words.length;
      let nodes: Inline[];
      if (draft.type === "code") nodes = [text];
      // The last marks could be half of a longer one.
      else nodes = isEnd ? readInline(text.replace(/[*`\\]+$/, ""), true) : readInline(text);
      words += getWords(nodes);
      return { start, nodes };
    };
    const readAll = (texts: string[], isEnd: boolean) =>
      texts.map((text, i) => read(text, isEnd && i === texts.length - 1));

    switch (draft.type) {
      case "rule":
        return { type: "rule", runs: [read("", false)] };
      case "list":
        return { type: "list", first: draft.first, runs: readAll(draft.items, isLast) };
      case "table": {
        const rows = draft.rows.map((row, i) => readAll(row, isLast && i === draft.rows.length - 1));
        return { type: "table", columns: rows[0].length, rows, runs: rows.flat() };
      }
      default:
        return { type: draft.type, runs: [read(draft.text, isLast)] };
    }
  });
  return { blocks, words };
}

/**
 * The first `length` characters of a reply's words, still formatted. Blocks that
 * show whole stay the same objects, so drawing them again can be skipped.
 */
export function cutReply({ blocks, words }: Reply, length: number): Reply {
  if (length >= words.length) return { blocks, words };
  const shows = ({ start }: Run) => length > 0 && start <= length;
  const cut = (run: Run): Run => ({ ...run, nodes: cutNodes(run.nodes, length - run.start) });

  const whole = blocks.filter((block) => shows(block.runs[0]));
  const last = whole.pop();
  if (!last) return { blocks: [], words: "" };
  const runs = last.runs.filter(shows).map(cut);
  const end: Block =
    last.type === "table"
      ? { ...last, runs, rows: last.rows.map((row) => row.filter(shows).map(cut)).filter((row) => row.length > 0) }
      : { ...last, runs };
  return { blocks: [...whole, end], words: words.slice(0, length) };
}

function cutNodes(nodes: Inline[], length: number): Inline[] {
  const kept: Inline[] = [];
  let left = length;
  for (const node of nodes) {
    if (left <= 0) break;
    if (typeof node === "string") kept.push(node.slice(0, left));
    else if (node.type === "code") kept.push({ ...node, text: node.text.slice(0, left) });
    else kept.push({ ...node, children: cutNodes(node.children, left) });
    left -= getWords([node]).length;
  }
  return kept;
}

/** The words for the live region: rows as sentences, and no rules. */
export function toPlainText({ blocks }: Reply): string {
  const readRun = (run: Run) => getWords(run.nodes);
  return blocks
    .flatMap((block) => {
      if (block.type === "rule") return [];
      if (block.type === "table") return block.rows.map((row) => row.map(readRun).join(", "));
      return block.runs.map(readRun);
    })
    .join("\n");
}

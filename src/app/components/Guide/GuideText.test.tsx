import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import GuideText from "./GuideText";
import { getAllowedUrl, GUIDE_LINKS } from "./guideLinks";
import { cutReply, readReply, toPlainText } from "./guideMarkdown";

/** The markup without its classes. */
const draw = (text: string, isWriting = false) =>
  renderToStaticMarkup(<GuideText reply={readReply(text, isWriting)} />).replace(/ (class|style)="[^"]*"/g, "");

describe("GuideText", () => {
  it("draws paragraphs, bold, italic and code", () => {
    expect(draw("I use **Rust** and *Tokio*.\nWith `cargo`.\n\nThat's it: 2 * 3 * 4.")).toBe(
      "<div><p>I use <strong>Rust</strong> and <em>Tokio</em>.\nWith <code>cargo</code>.</p>" +
        "<p>That&#x27;s it: 2 * 3 * 4.</p></div>"
    );
  });

  it("draws lists, and the text around them", () => {
    expect(draw("## Two things\nThey are:\n- **BFR**, a game\n- Cloo,\n  a terminal\n\n1. One\n2) Two")).toBe(
      "<div><p>Two things</p><p>They are:</p><ul><li><strong>BFR</strong>, a game</li><li>Cloo, a terminal</li></ul>" +
        '<ol start="1"><li>One</li><li>Two</li></ol></div>'
    );
  });

  it("draws quotes, rules and tables", () => {
    expect(draw("I wrote:\n> Docs are **infrastructure**.\n> Keep them true.\n\n---\n\nSo do.")).toBe(
      "<div><p>I wrote:</p><blockquote>Docs are <strong>infrastructure</strong>.\nKeep them true.</blockquote>" +
        "<hr/><p>So do.</p></div>"
    );
    expect(draw("| Note | About |\n|:--|--:|\n| *Loops* | a \\| b |\n| Docs |")).toContain(
      "<thead><tr><th>Note</th><th>About</th></tr></thead><tbody>" +
        "<tr><td><em>Loops</em></td><td>a | b</td></tr><tr><td>Docs</td></tr></tbody>"
    );
    expect(draw("Either this | or that.")).toBe("<div><p>Either this | or that.</p></div>");
  });

  it("shows HTML as it was written", () => {
    const html = '<img src=x onerror="alert(1)"><script>alert(1)</script>';
    for (const text of [html, `**${html}**`, `- ${html}`, `> ${html}`, `|a|b|\n|-|-|\n|${html}|b|`, `\`${html}\``, `\`\`\`\n${html}\n\`\`\``]) {
      expect(draw(text)).not.toMatch(/<(img|script)/);
      expect(draw(text)).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    }
  });

  it("links to allowed addresses in a new tab, and keeps the words of others", () => {
    expect(draw("[BFR](https://rebornbf.com) and [this](/how-it-works)")).toBe(
      '<div><p><a href="https://rebornbf.com" target="_blank" rel="noopener noreferrer">BFR</a> and ' +
        '<a href="https://glassatlas.dev/how-it-works" target="_blank" rel="noopener noreferrer">this</a></p></div>'
    );
    expect(draw("[click](javascript:alert) [me](https://evil.example)")).toBe("<div><p>click me</p></div>");
  });

  it("hides marks that are still being written", () => {
    expect(draw("I use **Ru", true)).toBe("<div><p>I use <strong>Ru</strong></p></div>");
    expect(draw("I use **", true)).toBe("<div><p>I use </p></div>");
    expect(draw("I use `car", true)).toBe("<div><p>I use <code>car</code></p></div>");
    expect(draw("2*3*4", true)).toBe("<div><p>2*3*4</p></div>");
    expect(draw("2*3*4")).toBe("<div><p>2*3*4</p></div>");
    expect(draw("It's *It", true)).toBe("<div><p>It&#x27;s <em>It</em></p></div>");
    expect(draw("It's ***Bo", true)).toBe("<div><p>It&#x27;s <strong><em>Bo</em></strong></p></div>");
    expect(draw("See [BFR](https://reb", true)).toBe("<div><p>See </p></div>");
    expect(draw("**See [BFR](https://rebornbf.com) no", true)).toContain("<strong>See <a");
    expect(draw("I use **Ru")).toBe("<div><p>I use **Ru</p></div>");
  });

  it("gives the words alone for the live region", () => {
    expect(toPlainText(readReply("**BFR** is:\n- a [game](https://rebornbf.com)\n- `free`"))).toBe("BFR is:\na game\nfree");
    expect(toPlainText(readReply("> Quoted\n\n---\n\n|a|b|\n|-|-|\n|**c**|d|"))).toBe("Quoted\na, b\nc, d");
  });
});

const SAMPLE = `## What I'd look at

I'd start with **BFR**, then *Weather*, with \`npm run dev\`. See [how it works](/how-it-works) or **the [**rest**](/notes)**.
A second line with ***both*** and 2 * 3 * 4, 2*3, an \\*escaped\\* star, [an array] and [1].

| Project | Language |
|:--|--:|
| **BFR** | TypeScript |
| Cloo | a \\| b |

- one **bold
- * two
- three
  goes on

1. One
12. Twelve

1990 was a year. 12.5 is a number.
> Quoted, *with care*
> and more

\`\`\`js
const a = b * 2;
# not a heading | or a table
\`\`\`

---

The [last](https://evil.example/) words.`.replace("one **bold", "one");

describe("a reply that is arriving", () => {
  const final = readReply(SAMPLE);

  it("never changes what it shows already", () => {
    for (let length = 1; length < SAMPLE.length; length++) {
      const { words, blocks } = readReply(SAMPLE.slice(0, length), true);
      expect(final.words.startsWith(words), `${JSON.stringify(words.slice(-40))} after ${length}`).toBe(true);
      // The same formatting too, apart from marks whose second half is still to come.
      const kinds = blocks.map(({ type }) => type);
      expect(final.blocks.slice(0, kinds.length).map(({ type }) => type)).toEqual(kinds);
    }
  });

  it("keeps up with what has arrived", () => {
    // What waits is at most a link, or a table's first two lines.
    for (let length = 1; length < SAMPLE.length; length++) {
      const now = readReply(SAMPLE.slice(0, length), true).words.length;
      const before = readReply(SAMPLE.slice(0, Math.max(0, length - 45)), true).words.length;
      expect(now, `after ${length}`).toBeGreaterThan(before - (length <= 45 ? 1 : 0));
    }
  });

  it("goes on when a bracket or a star turns out to be only that", () => {
    expect(readReply("See [1] and", true).words).toBe("See [1] and");
    expect(readReply(`An [open ${"word ".repeat(80)}`, true).words).toContain("[open word");
    expect(readReply("|x| is a size\nand", true).words).toBe("|x| is a size\nand");
  });
});

describe("cutReply", () => {
  const reply = readReply(SAMPLE);

  it("shows the first characters, with their formatting", () => {
    for (let length = 1; length <= reply.words.length; length++) {
      const cut = cutReply(reply, length);
      expect(cut.words).toBe(reply.words.slice(0, length));
      // Every run is a line of its own.
      const shown = cut.blocks.flatMap(({ runs }) => runs.map((run) => toPlainText({ blocks: [{ type: "paragraph", runs: [run] }], words: "" })));
      expect(shown.join("\n")).toBe(cut.words);
    }
    expect(renderToStaticMarkup(<GuideText reply={cutReply(readReply("See [how it works](/how-it-works) now"), 7)} />)).toContain(">how</a></p>");
  });

  it("gives a table all of its columns from the first cell", () => {
    const table = readReply("|a|b|c|\n|-|-|-|\n|d|e|f|");
    const markup = (length: number) => renderToStaticMarkup(<GuideText reply={cutReply(table, length)} />);
    const width = (length: number) => /width:[^"]*/.exec(markup(length))![0];
    expect(width(1)).toBe(width(Infinity));
    expect(markup(1).match(/<th /g)).toHaveLength(3);
    expect(markup(1)).not.toContain(">b<");
  });

  it("shows nothing at first, and everything at the end", () => {
    expect(cutReply(reply, 0).blocks).toEqual([]);
    expect(cutReply(reply, Infinity)).toEqual(reply);
  });

  it("keeps the blocks that are whole, so they needn't be drawn again", () => {
    const cut = cutReply(reply, reply.words.length - 3);
    expect(cut.blocks.length).toBe(reply.blocks.length);
    cut.blocks.slice(0, -1).forEach((block, i) => expect(block).toBe(reply.blocks[i]));
  });
});

describe("getAllowedUrl", () => {
  it("allows the list and Glass Atlas", () => {
    for (const { url } of GUIDE_LINKS) expect(getAllowedUrl(url)).toBe(url);
    expect(getAllowedUrl("https://glassatlas.dev/notes/some-note")).toBe("https://glassatlas.dev/notes/some-note");
    expect(getAllowedUrl("/notes/some-note")).toBe("https://glassatlas.dev/notes/some-note");
  });

  it.each([
    "http://glassatlas.dev/",
    "https://glassatlas.dev.evil.example/",
    "https://www.glassatlas.dev/",
    "https://glassatlas.dev:8443/",
    "https://glassatlas.dev@evil.example/",
    "https://me:secret@glassatlas.dev/",
    "blob:https://glassatlas.dev/1",
    "//evil.example/notes/a",
    "/bfr",
    "javascript:alert(1)",
    "mailto:someone@evil.example",
    "https://github.com/someone-else",
    "",
    null,
    {},
  ])("refuses %j", (url) => {
    expect(getAllowedUrl(url)).toBeNull();
  });
});

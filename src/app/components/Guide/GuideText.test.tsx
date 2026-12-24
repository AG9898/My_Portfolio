import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import GuideText, { toPlainText } from "./GuideText";
import { getAllowedUrl, GUIDE_LINKS } from "./guideLinks";

/** The markup without its classes. */
const draw = (text: string, isWriting = false) =>
  renderToStaticMarkup(<GuideText text={text} isWriting={isWriting} />).replace(/ class="[^"]*"/g, "");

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
    expect(draw("See [BFR](https://reb", true)).toBe("<div><p>See BFR</p></div>");
    expect(draw("I use **Ru")).toBe("<div><p>I use **Ru</p></div>");
  });

  it("gives the words alone for the live region", () => {
    expect(toPlainText("**BFR** is:\n- a [game](https://rebornbf.com)\n- `free`")).toBe("BFR is:\na game\nfree");
    expect(toPlainText("> Quoted\n\n---\n\n|a|b|\n|-|-|\n|**c**|d|")).toBe("Quoted\na, b\nc, d");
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

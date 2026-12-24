// The published file against the pages themselves: each window is rendered at
// each section, and every statement in the file has to be on it.

import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import About from "@/app/about/page";
import Bfr from "@/app/bfr/page";
import { BFR_ACTIVITY, BFR_FLOWS, BFR_PARTS } from "@/app/bfr/bfrData";
import Buddy from "@/app/buddy/page";
import Cloo from "@/app/cloo/page";
import Contact from "@/app/contact/page";
import Cv from "@/app/cv/page";
import { EVIDENCE_LEVELS } from "@/app/glass-atlas/glassAtlasData";
import GlassAtlas from "@/app/glass-atlas/page";
import { GET } from "@/app/guide-content.json/route";
import Home from "@/app/page";
import { SAMPLE_RECORDS } from "@/app/pigeoncoop/pigeonData";
import PigeonCoop from "@/app/pigeoncoop/page";
import Projects from "@/app/projects/page";
import { PROJECTS } from "@/app/projects/projectsData";
import Waypoint from "@/app/waypoint/page";
import Weather from "@/app/weather/page";
import resume from "@/data/resume";
import { APPS, COMPANIONS, type AppId } from "../appMetadata";
import { parseGuideAction } from "./guideActions";
import { getGuideContent } from "./guideContent";
import { findPrivateText, findProblems } from "./guideContentCheck";
import { GUIDE_REGISTRY } from "./guideRegistry";

const wanted = vi.hoisted(() => ({ section: null as string | null }));

vi.mock("@/app/components/View/SiteNavigator", () => ({
  // Shows the wanted section at once. The CV has them all on one sheet.
  useWindowSection: (app: string, active: string | null, show: (section: string) => void) => {
    if (app !== "cv" && wanted.section && wanted.section !== active) show(wanted.section);
  },
}));
vi.mock("@/app/components/WindowManager/useOpenApp", () => ({ useOpenApp: () => () => {} }));
vi.mock("@/app/components/WindowManager/useOpenCompanion", () => ({
  useOpenCompanion: () => () => {},
}));
vi.mock("next/image", () => ({ default: () => null }));

const PAGES: Record<AppId, ComponentType> = {
  home: Home,
  projects: Projects,
  about: About,
  contact: Contact,
  cv: Cv,
  "glass-atlas": GlassAtlas,
  weather: Weather,
  waypoint: Waypoint,
  pigeoncoop: PigeonCoop,
  buddy: Buddy,
  bfr: Bfr,
  cloo: Cloo,
};

/** Text a visitor reaches by using a control, so it isn't in the first render. */
const BEHIND_CONTROLS: Record<string, readonly string[]> = {
  "projects/all": PROJECTS.map(({ kind, status }) => `${kind}. ${status}.`),
  "bfr/activity": BFR_ACTIVITY.map(
    ({ day, battles, players }) =>
      `${day}: ${battles.toLocaleString("en-US")} battles, ${players} new players`
  ),
  "bfr/stack": [...Object.values(BFR_PARTS), ...Object.values(BFR_FLOWS)].map(
    ({ name, detail }) => `${name}. ${detail}`
  ),
  "glass-atlas/about": EVIDENCE_LEVELS.map(({ found, reply }) => `${found}. ${reply}`),
  "pigeoncoop/inspector": SAMPLE_RECORDS.map(({ name, purpose }) => `${name}: ${purpose}`),
};

function render(app: AppId, section: string | null) {
  wanted.section = section;
  const Page = PAGES[app];
  return renderToStaticMarkup(<Page />);
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#x27": "'" };

/** What is written on a page, and the names its controls and pictures have. */
function readText(html: string) {
  const names = Array.from(html.matchAll(/aria-label="([^"]*)"/g), (match) => match[1]);
  return [html.replace(/<[^>]*>/g, ""), ...names]
    .join(" ")
    .replace(/&([a-z]+|#x27);/g, (all, name) => ENTITIES[name] ?? all);
}

/** Spacing and marks differ between a page and a line of text. Words don't. */
const squash = (text: string) => text.toLowerCase().replace(/[\s\u200B.,;:-]/g, "");

/** The statements in `text` that `page` doesn't have, whole or as a list of names. */
function findMissing(text: string, page: string) {
  const shown = squash(page);
  return text
    .split(/\n|: |; |(?<=[.!?]) /)
    .filter((part) => !shown.includes(squash(part)))
    .filter((part) => !part.split(", ").every((name) => shown.includes(squash(name))));
}

const content = getGuideContent();
const sections = content.apps.flatMap((app) =>
  app.sections.map((section) => ({ ...section, app: app.id, name: `${app.id}/${section.id}` }))
);
const allText = [
  ...content.apps.map((app) => app.summary),
  ...sections.map((section) => section.text),
];

describe("guide-content.json", () => {
  it("is served as cacheable JSON with a version", async () => {
    const response = GET();
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(response.headers.get("cache-control")).toMatch(/public, max-age=\d+/);
    expect(await response.json()).toEqual(JSON.parse(JSON.stringify(content)));
    expect(content.version).toBe(1);
  });

  it("holds every app, section and spot in the registry", () => {
    expect(content.apps.map((app) => app.id)).toEqual(APPS.map((app) => app.id));
    for (const app of content.apps) {
      const registered = GUIDE_REGISTRY[app.id].sections;
      expect(app.sections.map((section) => section.id)).toEqual(Object.keys(registered));
      for (const section of app.sections) {
        expect(section.label).toBe(registered[section.id].label);
        expect(section.spots).toEqual(registered[section.id].spots ?? []);
      }
    }
  });

  it.each(sections)("says what the page says at $name", ({ app, id, name, text, spots }) => {
    const html = render(app, id);
    const page = [readText(html), ...(BEHIND_CONTROLS[name] ?? [])].join(" ");
    expect(findMissing(text, page)).toEqual([]);

    const inOwnWindow: string[] = Object.values(COMPANIONS)
      .filter((companion) => companion.app === app)
      .map((companion) => companion.spot);
    const missing = spots.filter(
      (spot) => !html.includes(`data-guide-spot="${spot}"`) && !inOwnWindow.includes(spot)
    );
    expect(missing).toEqual([]);
  });

  it("lists the live Glass Atlas and the live Waypoint as places to open", () => {
    const getSection = (app: string, id: string) =>
      content.apps.find((a) => a.id === app)?.sections.find((section) => section.id === id);
    expect(getSection("glass-atlas", "overview")?.label).toMatch(/live site/i);
    expect(getSection("waypoint", "overview")?.spots).toContain("phone");
  });

  it("introduces each app in words from Home", () => {
    const home = readText(render("home", null));
    expect(content.apps.flatMap((app) => findMissing(app.summary, home))).toEqual([]);
  });

  it("offers only addresses that are links on the page they name", () => {
    const { links } = content;
    expect(new Set(links.map((link) => link.id)).size).toBe(links.length);
    expect(new Set(links.map((link) => link.url)).size).toBe(links.length);
    for (const link of links) {
      const html = render(link.app, link.section ?? null).replace(/&amp;/g, "&");
      expect(html).toContain(`href="${link.url}"`);
    }
  });

  it("writes each statement once", () => {
    const answers = content.questions.map((question) => question.answer);
    const stops = content.tours.flatMap((tour) => tour.steps.map((step) => step.say));
    const statements = [...allText, ...answers, ...stops]
      .flatMap((text) => text.split(/\n|(?<=[.!?]) /))
      .filter((statement) => statement.length > 40);
    const repeated = statements.filter((text, index) => statements.indexOf(text) !== index);
    expect(repeated).toEqual([]);
  });

  it("stays small, and reports its size", () => {
    const bytes = JSON.stringify(content).length;
    const largest = [...sections].sort((a, b) => b.text.length - a.text.length)[0];
    console.info(
      `guide-content.json: ${bytes} characters, ${sections.length} sections, ` +
        `the largest ${largest.name} with ${largest.text.length}`
    );
    expect(findProblems(content)).toEqual([]);
  });
});

describe("suggested questions and tours", () => {
  const linkIds: string[] = content.links.map((link) => link.id);

  it.each(content.questions)("$question", ({ answer, action, links = [] }) => {
    expect(action).toBeDefined();
    // Unchanged by the check, so every app, section and spot in it exists.
    expect(parseGuideAction(action)).toEqual(action);
    expect(links.filter((id) => !linkIds.includes(id))).toEqual([]);
    // The same answer is given on the page, which has neither.
    expect(answer).not.toMatch(/\b(windows?|tabs?|dock)\b/);
  });

  it.each(content.tours)("$question", ({ steps }) => {
    const tour = { type: "tour", steps };
    expect(parseGuideAction(tour)).toEqual(tour);
    steps.forEach((step) => expect(step.section).toBeDefined());
  });

  it("have ids of their own", () => {
    const ids = [...content.questions, ...content.tours].map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("give only figures that a page gives", () => {
    const written = [
      ...content.questions.map((question) => question.answer),
      ...content.tours.flatMap((tour) => tour.steps.map((step) => step.say)),
    ];
    const figures = written.flatMap((text) => text.match(/\d[\d,.]*\d%?|\d%?/g) ?? []);
    expect(figures.length).toBeGreaterThan(0);
    expect(figures.filter((figure) => !allText.some((text) => text.includes(figure)))).toEqual([]);
  });
});

describe("what must never be published", () => {
  const addresses = content.links.map((link) => link.url);
  const check = (text: string) => findPrivateText(text, addresses);
  const phone = (resume.basics.phone ?? "").replace(/\D/g, "");

  it("knows the phone number it is looking for", () => {
    expect(phone).toHaveLength(10);
    expect(JSON.stringify(content)).not.toContain(phone);
  });

  it.each([
    resume.basics.phone ?? "",
    phone,
    `(${phone.slice(0, 3)}) ${phone.slice(3, 6)} ${phone.slice(6)}`,
    `+1 ${phone.slice(0, 3)}.${phone.slice(3, 6)}.${phone.slice(6)}`,
    "403-555-0100",
    "(403) 555 0100",
    "4035550100",
    "555-0100",
    "+44 20 7946 0958",
  ])("refuses a phone number: %#", (number) => {
    expect(check(`Call ${number} today.`)).toContain("a phone number");
  });

  it.each(["$25 a month", "CA$1,200", "€30", "US$ 9", "about 40 dollars", "300 CAD", "2.5k USD", "$25k"])(
    "refuses an amount of money: %s",
    (amount) => {
      expect(check(`It costs ${amount}.`)).toContain("an amount of money");
    }
  );

  it.each([
    "https://example.com/admin",
    "waypoint-demo.vercel.app",
    "bfr-server.someone.workers.dev",
    "github.com/AG9898/BFR",
    "https://github.com/AG9898/cloo/settings",
    "localhost:3130",
    "http://localhost/x",
    "192.168.1.20",
    "10.0.0.4:5432",
    "db.internal",
  ])("refuses an address that isn't on the site: %s", (address) => {
    expect(check(`It's at ${address}.`)).toHaveLength(1);
  });

  it("refuses another email address and a postal code", () => {
    expect(check("Write to someone@example.com.")).toHaveLength(1);
    expect(check("Calgary, AB T2P 1J9")).toEqual(["a postal code"]);
  });

  it("allows ordinary figures and names", () => {
    const text =
      "Next.js 16 and three.js, 1,010 commits, 43.9M battles, 2,661,561 calls, version 1.0.3, " +
      "2024-2025, 09:40, over localhost, Math.random, assistant_report, github.com/AG9898/cloo.";
    expect(check(text)).toEqual([]);
  });

  it("looks in every part of the file", () => {
    const copy = structuredClone(content);
    copy.apps[0].summary = "Call 403-555-0100.";
    copy.apps[1].sections[0].text = "It costs $25.";
    const spoiled = {
      ...copy,
      questions: [{ id: "a", question: "Where?", answer: "At secret.example.com." }],
      links: [...copy.links, { id: "b", label: "B", url: "http://example.org", app: "bfr" as const }],
    };
    expect(findProblems(spoiled)).toEqual([
      "/apps/home/summary: a phone number",
      "/apps/projects/sections/all/text: an amount of money",
      "/links/b/url: not an https address",
      "/questions/a/answer: an address that isn't published (secret.example.com)",
    ]);
  });
});

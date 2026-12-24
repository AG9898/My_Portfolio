// ─── Guide content file ───────────────────────────────────────────────────────
// Everything published at /guide-content.json, put together from the data the
// pages render, so it can't say anything they don't. Glass Atlas answers from it.
// Shape and limits: docs/ARCHITECTURE.md, "The content file".

import { ABOUT_PARTS, EDUCATION_NOTE, type AboutSection } from "@/app/about/aboutData";
import * as bfr from "@/app/bfr/bfrData";
import * as buddy from "@/app/buddy/buddyData";
import * as cloo from "@/app/cloo/clooData";
import { CONTACT_INVITATION, CONTACT_LINKS } from "@/app/contact/contactData";
import * as atlas from "@/app/glass-atlas/glassAtlasData";
import { HOME_PLACES, INTRO } from "@/app/homeData";
import * as pigeon from "@/app/pigeoncoop/pigeonData";
import { PROJECTS, type Category } from "@/app/projects/projectsData";
import { SITE_URL } from "@/app/siteMetadata";
import * as waypoint from "@/app/waypoint/waypointData";
import * as weather from "@/app/weather/weatherData";
import resume from "@/data/resume";
import { APPS, type AppId } from "../appMetadata";
import { formatDateRange } from "../CV/resumeFormat";
import type { GuidePlace } from "./guideActions";
import { GUIDE_QUESTIONS, GUIDE_TOURS, type GuideQuestion, type GuideTour } from "./guideAnswers";
import { findProblems } from "./guideContentCheck";
import { GUIDE_LINKS, type GuideLink } from "./guideLinks";
import { GUIDE_REGISTRY } from "./guideRegistry";

/** Raise this when a field is renamed, removed or means something else. */
export const GUIDE_CONTENT_VERSION = 1;

export interface GuideContentSection {
  id: string;
  label: string;
  spots: readonly string[];
  /** One statement or a short paragraph to a line. */
  text: string;
  /** Other places whose text this section shows as well, so it is written once. */
  alsoShows?: readonly Pick<GuidePlace, "app" | "section">[];
}

export interface GuideContentApp {
  id: AppId;
  label: string;
  /** The app's address on this site. */
  path: string;
  /** Lowercase names a visitor might type. */
  names: readonly string[];
  /** What it is, in a sentence or two. */
  summary: string;
  sections: GuideContentSection[];
}

export interface GuideContent {
  version: typeof GUIDE_CONTENT_VERSION;
  site: string;
  apps: GuideContentApp[];
  links: readonly GuideLink[];
  questions: readonly GuideQuestion[];
  tours: readonly GuideTour[];
}

// ─── Writing data as sentences ────────────────────────────────────────────────

const stop = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`);

/** "Label: value." A label that is a sentence already keeps its own ending. */
const line = (label: string, value: string) =>
  `${label}${/[.!?]$/.test(label) ? "" : ":"} ${stop(value)}`;

const facts = (items: readonly { label: string; value: string }[]) =>
  items.map((item) => line(item.label, item.value));

const points = (items: readonly { title: string; result?: string; detail: string }[]) =>
  items.map(({ title, result, detail }) => line(title, result ? `${result} ${detail}` : detail));

const route = (steps: readonly { name: string; detail: string }[]) =>
  steps.map((step) => line(step.name, step.detail));

const stack = (groups: readonly { label: string; items: readonly string[] }[]) =>
  groups.map(({ label, items }) =>
    line(label, items.join(items.some((item) => item.includes(",")) ? "; " : ", "))
  );

/** Lines under the heading they have on the page. */
const under = (heading: string, lines: readonly string[]) => [`${heading}:`, ...lines];

const count = (value: number) => value.toLocaleString("en-US");

// ─── What each section says ───────────────────────────────────────────────────

const getProjectNames = (category: Category) =>
  stop(PROJECTS.filter((project) => project.category === category).map((p) => p.name).join(", "));

function getAboutLines(id: AboutSection) {
  const part = ABOUT_PARTS.find((candidate) => candidate.id === id);
  if (!part) throw new Error(`About has no part called ${id}`);
  return [
    stop(part.title),
    ...(part.lead ? [part.lead] : []),
    ...part.entries.flatMap((entry) => [
      line(entry.title, entry.text ?? (entry.list ?? []).join(" ")),
      ...(entry.seenIn ? [line(getLabel(entry.seenIn.app), entry.seenIn.text)] : []),
    ]),
  ];
}

const getLabel = (id: AppId) => APPS.find((app) => app.id === id)?.label ?? id;

const SECTION_LINES: Record<AppId, Record<string, readonly string[]>> = {
  home: {},
  projects: {
    all: PROJECTS.map((project) => line(project.name, `${project.kind}. ${project.status}`)),
    frontend: [getProjectNames("frontend")],
    "agent-tools": [getProjectNames("agent-tools")],
    "client-work": [getProjectNames("client-work")],
  },
  about: {
    about: getAboutLines("about"),
    "my-path": [...getAboutLines("my-path"), EDUCATION_NOTE],
    "how-i-work": getAboutLines("how-i-work"),
    "interface-craft": getAboutLines("interface-craft"),
    "what-i-value": getAboutLines("what-i-value"),
  },
  contact: {
    paths: [
      ...CONTACT_LINKS.flatMap(({ label, address, note }) =>
        note ? [line(label, `${address}. ${note}`)] : []
      ),
      CONTACT_INVITATION,
    ],
  },
  cv: {
    experience: resume.work.flatMap((job) => [
      line(
        formatDateRange(job.startDate, job.endDate),
        [job.position, job.name, job.location].filter(Boolean).join(", ")
      ),
      ...(job.highlights?.length ? job.highlights : job.summary ? [job.summary] : []),
    ]),
    education: resume.education.map((school) =>
      line(
        formatDateRange(school.startDate, school.endDate),
        [school.studyType, school.area, school.institution, school.location]
          .filter(Boolean)
          .join(", ")
      )
    ),
    projects: resume.projects.flatMap((project) => [
      stop(project.name),
      ...(project.description ? [project.description] : []),
      ...(project.highlights ?? []),
    ]),
    skills: stack(resume.skills.map(({ name, keywords }) => ({ label: name, items: keywords }))),
  },
  "glass-atlas": {
    // The section is the site itself, in a frame.
    overview: [line("Live site", atlas.GLASS_ATLAS_LINKS.site.label)],
    about: [
      atlas.GLASS_ATLAS_LEAD,
      atlas.GLASS_ATLAS_REASON,
      ...points([atlas.GLASS_ATLAS_GAPS]),
      ...under("How it answers", points(atlas.GLASS_ATLAS_HIGHLIGHTS)),
      ...atlas.EVIDENCE_LEVELS.map((level) =>
        line(level.label, `${stop(level.found)} ${level.reply}`)
      ),
      line("Writing", atlas.GLASS_ATLAS_WRITING),
    ],
    map: [
      stop(atlas.GLASS_ATLAS_MAP.title),
      atlas.GLASS_ATLAS_MAP.lead,
      atlas.GLASS_ATLAS_MAP.note,
      ...atlas.NOTES.map((note) => stop(note.title)),
    ],
    stack: [
      atlas.GLASS_ATLAS_BUILT.lead,
      ...under("Four kinds of question", facts(atlas.QUESTION_KINDS)),
      ...under("Where a question goes", route(atlas.GLASS_ATLAS_ROUTE)),
      ...under("Built with", stack(atlas.GLASS_ATLAS_STACK)),
    ],
    links: [atlas.GLASS_ATLAS_ACCESS],
  },
  weather: {
    overview: [
      weather.WEATHER_LEAD,
      ...route(weather.WEATHER_LABS.map((lab) => ({ name: lab.name, detail: lab.use }))),
      weather.WEATHER_COUNTS_NOTE,
      line("Why I made it", weather.WEATHER_REASON),
      ...points(weather.WEATHER_NOTES),
    ],
    task: [
      line(weather.WEATHER_TASK.title, weather.WEATHER_TASK.lead),
      weather.WEATHER_TASK.note,
      ...under("The full version", facts(weather.WEATHER_TASK_FACTS)),
    ],
    features: [
      weather.WEATHER_RUN.lead,
      ...weather.WEATHER_STEPS.flatMap((step) => [
        line(step.title, step.text),
        ...(step.more ? points([step.more]) : []),
      ]),
    ],
    stack: [
      weather.WEATHER_BUILT.lead,
      ...under("Where a session goes", route(weather.WEATHER_ROUTE)),
      ...under("Built with", stack(weather.WEATHER_STACK)),
    ],
    links: [weather.WEATHER_SOURCE],
  },
  waypoint: {
    overview: [
      waypoint.WAYPOINT_LEAD,
      line("Why I made it", waypoint.WAYPOINT_REASON),
      line("The design", waypoint.WAYPOINT_FOCUS),
      ...points(waypoint.WAYPOINT_IDEAS),
      line("The demo", waypoint.WAYPOINT_PRIVACY),
    ],
    features: facts(waypoint.WAYPOINT_PARTS),
    design: [
      waypoint.WAYPOINT_THEMES_LEAD,
      ...route(waypoint.WAYPOINT_THEMES.map(({ label, origin }) => ({ name: label, detail: origin }))),
      ...under("Details", points(waypoint.WAYPOINT_DETAILS)),
    ],
    stack: [
      waypoint.WAYPOINT_BUILT_LEAD,
      ...under("Decisions", points(waypoint.WAYPOINT_NOTES)),
      ...under("Built with", stack(waypoint.WAYPOINT_STACK)),
    ],
  },
  pigeoncoop: {
    overview: [
      pigeon.PIGEON_LEAD,
      pigeon.PIGEON_SAMPLE_NOTE,
      ...points([pigeon.PIGEON_STATE.working, pigeon.PIGEON_STATE.building]),
      line(pigeon.PIGEON_FUTURE.title, pigeon.PIGEON_FUTURE.text),
      line(pigeon.PIGEON_WHY.title, `${pigeon.PIGEON_WHY.text} ${pigeon.PIGEON_WHY.sources}`),
      ...under("Where it stands", facts(pigeon.PIGEON_STATUS)),
      pigeon.PIGEON_STATUS_NOTE,
    ],
    inspector: [
      stop(pigeon.PIGEON_RECORDS.title),
      pigeon.PIGEON_RECORDS.lead,
      ...pigeon.SAMPLE_RECORDS.map((record) => line(record.name, record.purpose)),
      pigeon.PIGEON_RECORDS.sources,
      ...facts(pigeon.SOURCE_TIERS),
    ],
    features: [
      pigeon.PIGEON_PROGRESS.lead,
      ...under("Works today", points(pigeon.PIGEON_WORKING)),
      line("Replay", pigeon.PIGEON_REPLAY),
      line(pigeon.PIGEON_REVIEW.title, `${pigeon.PIGEON_REVIEW.text} ${pigeon.PIGEON_REVIEW.note}`),
      ...under("Still to come", facts(pigeon.PIGEON_PLANNED)),
    ],
    stack: [
      pigeon.PIGEON_BUILT.lead,
      ...under("Where a record goes", route(pigeon.PIGEON_ROUTE)),
      ...under("Decisions", points(pigeon.PIGEON_DECISIONS)),
      ...under("Built with", stack(pigeon.PIGEON_STACK)),
    ],
    links: [pigeon.PIGEON_NO_RELEASE],
  },
  buddy: {
    overview: [
      buddy.BUDDY_LEAD,
      ...under("What each move means", facts(buddy.BUDDY_MOVES)),
      ...points(buddy.BUDDY_NOTES),
      ...facts(buddy.BUDDY_FACTS),
    ],
    features: [buddy.BUDDY_DOES.lead, ...points(buddy.FEATURES)],
    stack: [
      buddy.BUDDY_BUILT.lead,
      ...under("Where an event goes", route(buddy.BUDDY_ROUTE)),
      ...under("Built with", stack(buddy.STACK_GROUPS)),
    ],
    links: [line("Install", buddy.BUDDY_INSTALL), buddy.BUDDY_AFTER_INSTALL],
  },
  bfr: {
    overview: [
      bfr.BFR_LEAD,
      ...facts(bfr.BFR_TO_DATE_FACTS),
      bfr.BFR_TOTALS_NOTE,
      line("The game", bfr.BFR_GAME),
      line("Running it", bfr.BFR_RUNNING),
      bfr.BFR_LESSON,
      ...under(
        "So far",
        bfr.BFR_LOG.map((entry) => line(entry.date, `${stop(entry.title)} ${entry.detail}`))
      ),
      ...under("Ten days after launch", facts([...bfr.BFR_STATS, ...bfr.BFR_GAMEPLAY_VOLUME])),
      bfr.BFR_SNAPSHOT_NOTE,
      ...under("The first month", facts(bfr.BFR_BUILD_FACTS)),
      bfr.BFR_DISCLAIMER,
    ],
    battle: [bfr.BFR_BATTLE.lead, bfr.BFR_BATTLE.fairness, ...under("A turn", facts(bfr.BFR_TURN))],
    activity: [
      stop(bfr.BFR_ACTIVITY_TITLE),
      ...bfr.BFR_ACTIVITY.map((entry) =>
        line(entry.day, `${count(entry.battles)} battles, ${count(entry.players)} new players`)
      ),
      bfr.BFR_ACTIVITY_NOTE,
      ...under("Releases", facts(bfr.BFR_RELEASES)),
    ],
    scaling: [
      bfr.BFR_SCALING_SUMMARY,
      ...facts(bfr.BFR_SCALING_RESULTS),
      bfr.BFR_INVOCATIONS_NOTE,
      ...facts(bfr.BFR_INVOCATIONS.map(({ day, value }) => ({ label: day, value: count(value) }))),
      ...under(
        "Every change",
        bfr.BFR_CHANGES.map((change) =>
          [
            stop(change.title),
            stop(change.basis ? `${change.date}, ${change.basis.toLowerCase()}` : change.date),
            change.result,
            change.before,
            change.change,
          ].join(" ")
        )
      ),
      bfr.BFR_CHANGES_NOTE,
      line(bfr.BFR_HOSTING.title, bfr.BFR_HOSTING.lead),
      ...facts(
        bfr.BFR_HOSTING_USAGE.map((row) => ({
          label: row.label,
          value: `${row.used} GB used, ${row.included} GB included`,
        }))
      ),
      bfr.BFR_HOSTING.measured,
      ...points([bfr.BFR_RELEASING]),
    ],
    stack: [
      bfr.BFR_SERVICES.lead,
      ...route([...Object.values(bfr.BFR_PARTS), ...Object.values(bfr.BFR_FLOWS)]),
      line(bfr.BFR_REPLAY.title, bfr.BFR_REPLAY.lead),
      ...under("Decisions", points(bfr.BFR_ARCHITECTURE_NOTES)),
      ...under("Built with", stack(bfr.BFR_STACK_GROUPS)),
    ],
    links: [bfr.BFR_SOURCE],
  },
  cloo: {
    workspace: [cloo.CLOO_WORKSPACE_NOTE, cloo.CLOO_BOUNDARY],
    overview: [
      cloo.CLOO_PROJECT.lead,
      line("What works today", cloo.CLOO_PROJECT.overview),
      cloo.CLOO_PROJECT.audience,
      ...points(cloo.CLOO_NOTES),
    ],
    features: [
      line("The attention queue", cloo.CLOO_ATTENTION.text),
      ...points(cloo.CLOO_FEATURES),
    ],
    stack: [
      cloo.CLOO_BUILT.lead,
      ...under("How it fits together", route(cloo.CLOO_ROUTE)),
      ...under("Built with", stack(cloo.CLOO_STACK)),
    ],
    status: [
      ...facts(cloo.CLOO_STATUS_FACTS),
      line("Install", cloo.CLOO_INSTALL),
      cloo.CLOO_INSTALL_NOTE,
    ],
  },
};

const ALSO_SHOWS: Partial<Record<AppId, Record<string, GuideContentSection["alsoShows"]>>> = {
  // The overview lists the main changes, and Scaling lists all of them.
  bfr: { overview: [{ app: "bfr", section: "scaling" }] },
  // The dated entries are the résumé's own.
  about: {
    "my-path": [
      { app: "cv", section: "experience" },
      { app: "cv", section: "education" },
    ],
  },
};

// ─── Putting it together ──────────────────────────────────────────────────────

function getSummary(id: AppId) {
  if (id === "home") return `${INTRO.what} ${INTRO.now}`;
  if (id === "projects") {
    return line("What I've built", PROJECTS.map((project) => project.name).join(", "));
  }
  const summary =
    PROJECTS.find((project) => project.app === id)?.summary ??
    HOME_PLACES.find((place) => place.id === id)?.meta;
  if (!summary) throw new Error(`The guide has no summary for ${id}`);
  return stop(summary);
}

/** Drops the marks a page turns into code, and the spaces it breaks lines at. */
const toPlainText = (lines: readonly string[]) => lines.join("\n").replace(/[`\u200B]/g, "");

function getSections(app: AppId): GuideContentSection[] {
  return Object.entries(GUIDE_REGISTRY[app].sections).map(([id, { label, spots = [] }]) => ({
    id,
    label,
    spots,
    text: toPlainText(SECTION_LINES[app][id] ?? []),
    alsoShows: ALSO_SHOWS[app]?.[id],
  }));
}

/** Throws rather than publish something that shouldn't be, which fails the build. */
export function getGuideContent(): GuideContent {
  const content: GuideContent = {
    version: GUIDE_CONTENT_VERSION,
    site: SITE_URL,
    apps: APPS.map(({ id, label, route: path }) => ({
      id,
      label,
      path,
      names: GUIDE_REGISTRY[id].names,
      summary: getSummary(id),
      sections: getSections(id),
    })),
    links: GUIDE_LINKS,
    questions: GUIDE_QUESTIONS,
    tours: GUIDE_TOURS,
  };
  const problems = findProblems(content);
  if (problems.length > 0) {
    throw new Error(`guide-content.json can't be published:\n${problems.join("\n")}`);
  }
  return content;
}

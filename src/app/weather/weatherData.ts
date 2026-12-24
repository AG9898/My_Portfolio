// Typed, UI-free source for the /weather window.

export type WeatherSection = "overview" | "task" | "features" | "stack" | "links";

export const WEATHER_SECTIONS: { id: WeatherSection; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "task", label: "Try a task" },
  { id: "features", label: "How a study runs" },
  { id: "stack", label: "How it's built" },
  { id: "links", label: "Links" },
];

export const WEATHER_LINKS = {
  site: { href: "https://ubcpsych.com", label: "ubcpsych.com" },
  legacy: {
    href: "https://weather-and-wellness-dashboard.vercel.app",
    label: "weather-and-wellness-dashboard.vercel.app",
  },
};

/**
 * The labs that use it. Counts are never added together, and the misokinesia
 * count is the study's total across both universities, never one lab's own.
 */
export const WEATHER_LABS: { name: string; use: string }[] = [
  {
    name: "UBC Department of Psychology",
    use: "I built it for this lab. Its study asked whether the weather on a given day shows up in how people feel and think. More than 180 people took part, each answering four questionnaires and doing three thinking tasks. It has finished collecting for now.",
  },
  {
    name: "Yonsei University Department of Psychology, Seoul",
    use: "Runs the misokinesia study, which is still going. Misokinesia is being sensitive to other people's fidgeting, such as someone clicking a pen. Participants watch short clips and answer a few questions after each, in English or Korean. The study has about 250 participants in total, across UBC and Yonsei.",
  },
  {
    name: "Interhemispheric Transfer Time (IHTT) lab",
    use: "Uses it for a reaction-time task.",
  },
];

export const WEATHER_COUNTS_DATE = "22 December 2026";

export const WEATHER_ROUTE: { name: string; detail: string }[] = [
  {
    name: "Next.js on Vercel",
    detail:
      "What participants and research staff see. Upstash Redis caches the weather and analytics views that get read most.",
  },
  {
    name: "FastAPI on Railway",
    detail: "Works out each session's scores and runs the models.",
  },
  {
    name: "Supabase",
    detail: "Postgres holds the study data. Sign-in carries which lab a person belongs to.",
  },
];

export const WEATHER_STACK: { label: string; items: string[] }[] = [
  {
    label: "Frontend",
    items: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS v4",
      "shadcn/ui",
      "Highcharts",
      "Anime.js",
    ],
  },
  {
    label: "Backend and statistics",
    items: ["FastAPI", "Python", "SQLAlchemy", "Alembic", "statsmodels", "NumPy", "Pandas"],
  },
  {
    label: "Data and sign-in",
    items: ["Supabase Postgres", "Supabase Auth", "Upstash Redis", "Next.js Route Handlers"],
  },
  { label: "Testing", items: ["Vitest", "pytest", "ESLint"] },
];

// ─── Copy ─────────────────────────────────────────────────────────────────────
// Read by both the window and the page view, so neither can drift.

/** The clocks in the page's opening: the two cities that have been confirmed. */
export const WEATHER_CLOCKS = [
  {
    city: "Vancouver",
    timeZone: "America/Vancouver",
    lab: "UBC Department of Psychology",
    detail: "The lab I built it for. Its weather study has finished for now.",
  },
  {
    city: "Seoul",
    timeZone: "Asia/Seoul",
    lab: "Yonsei University Department of Psychology",
    detail: "Running the misokinesia study, which is still going.",
  },
] as const;

export const WEATHER_LEAD =
  "Three research labs use this web platform to run their studies. A research assistant starts a session, the participant works through tasks and surveys, and the platform scores them automatically.";

export const WEATHER_REASON =
  "I wanted to help out a psychology lab and give them tools that worked better than the ones they were using. The first study was about the weather, so the platform also matched its results to each day's temperature, rain and daylight. I built all of it myself.";

export const WEATHER_COUNTS_NOTE = `Participant counts as of ${WEATHER_COUNTS_DATE}.`;

export const WEATHER_NOTES = [
  {
    title: "Keeping each lab's data separate.",
    detail:
      "Each staff account belongs to a lab, and that decides which data it can reach.",
  },
  {
    title: "Working out the results.",
    detail:
      "The server does all the scoring. The weather analysis uses mixed-effects models, a type of statistics that allows for many sessions sharing the same day.",
  },
] as const;

export const WEATHER_TASK = {
  title: "Backwards digit span",
  lead: "This task measures working memory. You see a run of digits, then enter them in reverse order. It's a short sample with the same timing and marking as the full task.",
  note: "A sample for this page. Nothing you enter is saved or sent, and the result isn't an assessment.",
} as const;

/** The task as the platform runs it, where this page has a short sample. */
export const WEATHER_TASK_FACTS: { label: string; value: string }[] = [
  { label: "Trials", value: "14, two at each length from 3 to 9 digits" },
  { label: "Digits", value: "1 to 9, never repeated within a sequence" },
  { label: "Timing", value: "One second a digit, with no limit on the answer" },
  { label: "Marking", value: "All or nothing for each sequence" },
  { label: "Scores", value: "How many were right, and the longest one that was" },
];

export const WEATHER_SOURCE = "The repository is private. I can share access on request.";

export const WEATHER_SHOTS = {
  card: {
    src: "/Weather-Wellness/WeatherCard.png",
    alt: "The platform's weather card: daily temperature from March 2025 to March 2026 as a line chart",
    width: 925,
    height: 478,
    caption: "Daily temperature from March 2025 to March 2026, as research staff see it.",
  },
  days: {
    src: "/Weather-Wellness/Stat-example1.png",
    alt: "Day-level temperature summary with a histogram of study days and one participant's details beside it",
    width: 847,
    height: 801,
    caption: "Study days by temperature. Values are covered to protect confidentiality.",
  },
  model: {
    src: "/Weather-Wellness/Stat-example2.png",
    alt: "A model result: an effect plot of points around a fitted line, with the coefficient, interval and p-value covered",
    width: 904,
    height: 829,
    caption: "One model's result. Values are covered to protect confidentiality.",
  },
} as const;

export const WEATHER_RUN = {
  title: "How the weather study ran",
  lead: "This is how one day of the weather study went through the platform. The study has finished collecting for now, so the daily weather feed is switched off.",
} as const;

/** In order: each step only happens once the one before it has. */
export const WEATHER_STEPS: {
  title: string;
  text: string;
  more?: { title: string; detail: string };
  shot?: (typeof WEATHER_SHOTS)[keyof typeof WEATHER_SHOTS];
}[] = [
  {
    title: "The day's weather arrived",
    text: "During the study, the platform collected each day's observations from the UBC EOS weather station and kept them beside that day's sessions.",
    more: {
      title: "Filling in the days before it existed",
      detail:
        "A separate service pulled the history from Open-Meteo for the whole study period. It can run twice without creating duplicates, and locks each station so two runs can't collide.",
    },
  },
  {
    title: "A participant took part",
    text: "A research assistant started a session, and the participant worked through four questionnaires, then a backwards digit span, a Stroop task and a card sorting task, with the three tasks in a random order. Everything is anonymous.",
    more: {
      title: "When a session was a mistake",
      detail:
        "Research assistants can undo the most recent session. It deletes everything from that session in one step and leaves an entry in the audit log.",
    },
  },
  {
    title: "The server scored it",
    text: "The backend worked out the score for every questionnaire and task. Staff can look at sessions grouped by how warm or cold the day was, and open any one of them.",
    shot: WEATHER_SHOTS.days,
  },
  {
    title: "The models ran",
    text: "Mixed-effects regressions in statsmodels tested temperature, precipitation and daylight against each outcome. The dashboard shows the effect, the fitted line and its confidence interval. Only research staff can see it.",
    shot: WEATHER_SHOTS.model,
  },
];

export const WEATHER_BUILT = {
  title: "How the platform is built",
  lead: "Participants and research staff use the web app. A separate Python backend works out the scores and runs the models.",
} as const;

// ─── BFR showcase content ─────────────────────────────────────────────────────
// Typed, UI-free source for the /bfr window. Current totals and BFR_ACTIVITY come
// from BFR's public stats feed (data.rebornbf.com, read 2026-12-22); the guild
// count is from resume.json. The launch snapshot was read on 2026-10-22 from
// Supabase counts, the Discord invite API, and Vercel billing usage. Show each
// with its date. No game art is used anywhere in the showcase:
// neither the original Brave Frontier assets nor BFR's own generated art.

export type BfrSection = "overview" | "battle" | "activity" | "scaling" | "stack" | "links";

export const BFR_SECTIONS: { id: BfrSection; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "battle", label: "Battle" },
  { id: "activity", label: "Activity" },
  { id: "scaling", label: "Scaling" },
  { id: "stack", label: "How it's built" },
  { id: "links", label: "Links" },
];

export const BFR_TOTALS_DATE = "22 December 2026";

export const BFR_TO_DATE: { value: string; label: string }[] = [
  { value: "23,981", label: "players" },
  { value: "43.9M", label: "battles, including automatic runs" },
  { value: "340+", label: "guilds" },
];

export const BFR_LOG: { date: string; title: string; detail: string }[] = [
  {
    date: "23 Sep",
    title: "First commit",
    detail: "I built the first release over about a month, on my own.",
  },
  {
    date: "13 Oct",
    title: "Launch, then an outage",
    detail:
      "About 400 players turned up on the first day. The database ran out of disk throughput and was down for about four hours.",
  },
  {
    date: "15 Oct",
    title: "Menus became static pages",
    detail:
      "Until then a server drew every menu for each request. The rebuild took a day, and server calls fell by about 88%.",
  },
  {
    date: "22 Oct",
    title: "10,830 accounts",
    detail: "Ten days after launch, growing by roughly 1,000 a day.",
  },
  {
    date: "10 Nov",
    title: "Guilds",
    detail: "Shared research, a guild exchange and weekly quests, plus a 200-floor tower.",
  },
  {
    date: "17 Nov",
    title: "A new region, and the move to Cloudflare",
    detail: "A new region to play through came out as the game moved over from Vercel.",
  },
  {
    date: "16 Dec",
    title: "Raid battles",
    detail:
      "Bosses for a group to fight together, with 30 new units, expeditions and daily quests.",
  },
];

/** Change between BFR's public daily totals, 9 to 22 December 2026. */
export const BFR_ACTIVITY: { day: string; battles: number; players: number }[] = [
  { day: "10 Dec", battles: 503_941, players: 66 },
  { day: "11 Dec", battles: 475_072, players: 50 },
  { day: "12 Dec", battles: 437_483, players: 40 },
  { day: "13 Dec", battles: 456_346, players: 68 },
  { day: "14 Dec", battles: 444_929, players: 92 },
  { day: "15 Dec", battles: 419_458, players: 74 },
  { day: "16 Dec", battles: 403_813, players: 97 },
  { day: "17 Dec", battles: 412_146, players: 102 },
  { day: "18 Dec", battles: 740_951, players: 112 },
  { day: "19 Dec", battles: 880_886, players: 117 },
  { day: "20 Dec", battles: 943_070, players: 117 },
  { day: "21 Dec", battles: 944_068, players: 113 },
  { day: "22 Dec", battles: 948_476, players: 128 },
];

/** From BFR's own News page. */
export const BFR_RELEASES: { label: string; value: string }[] = [
  { label: "7, 23 Oct", value: "New units, a new land, and the Arena" },
  { label: "7.5, 29 Oct", value: "Friends, sphere forging, and a Halloween event" },
  { label: "8, 10 Nov", value: "Guilds, guild quests, and a tower with 200 floors" },
  {
    label: "9, 17 Nov",
    value: "A new region, Grand Quests, and Arena matches against other players' squads",
  },
  { label: "10, 16 Dec", value: "Raid battles, 30 new units, expeditions, and daily quests" },
];

export const BFR_SNAPSHOT_DATE = "22 October 2026";

export const BFR_DISCLAIMER =
  "BFR is an unofficial, non-commercial fan revival of Brave Frontier. It is not affiliated with Alim Co., Ltd. or gumi Inc., who own Brave Frontier and its characters, art, music, and trademarks. The engineering shown here is mine; the game it revives is theirs.";

export const BFR_STATS: { value: string; label: string }[] = [
  { value: "10,830", label: "Player accounts" },
  { value: "7,784", label: "Active that week" },
  { value: "1.6M", label: "Requests a day" },
  { value: "1,370", label: "Discord members" },
];

export const BFR_GAMEPLAY_VOLUME: { value: string; label: string }[] = [
  { value: "916k", label: "Summons rolled" },
  { value: "947k", label: "Units owned" },
  { value: "About 1M", label: "Rewards checked" },
  { value: "323k", label: "Quest records" },
];

export const BFR_BUILD_FACTS: { value: string; label: string }[] = [
  { value: "1,010 in one month", label: "Commits" },
  { value: "About 175,000 lines", label: "TypeScript" },
  { value: "96 migrations", label: "Database" },
  { value: "About 400 files (Vitest and pgTAP)", label: "Tests" },
];

// Daily Vercel function invocations for the bfr project (billing usage export).
// The static-menu migration (RESOLVED-178) shipped during 15 Oct.
export const BFR_INVOCATIONS: { day: string; value: number; phase: "before" | "after" }[] = [
  { day: "14 Oct", value: 2_661_561, phase: "before" },
  { day: "15 Oct", value: 2_129_861, phase: "before" },
  { day: "16 Oct", value: 272_056, phase: "after" },
  { day: "17 Oct", value: 294_380, phase: "after" },
  { day: "18 Oct", value: 313_588, phase: "after" },
  { day: "19 Oct", value: 315_837, phase: "after" },
  { day: "20 Oct", value: 345_280, phase: "after" },
];

export const BFR_INVOCATIONS_NOTE =
  "Vercel function invocations, 14–20 October 2026. The static menus shipped during the 15th.";

export const BFR_SCALING_HEADLINE = "What I've changed since launch";

export const BFR_SCALING_SUMMARY =
  "The menus were the first big change. For the first two days, a server drew every menu screen on every request. I rebuilt them in one day as static pages that load the player's data in the browser. The game still got about 1.6 million requests a day, but far fewer of them needed a server to do any work.";

export const BFR_SCALING_RESULTS: { value: string; label: string }[] = [
  { label: "Server calls", value: "About 2.7 million a day, down to about 300,000" },
  { label: "Compute time", value: "About 17 hours a day, down to about 3" },
];

/** What kind of result it is. Only "Measured" ones were checked after the change. */
export type BfrBasis = "Measured" | "Estimate" | "Target";

export interface BfrChange {
  date: string;
  title: string;
  result: string;
  /** Left out where the result isn't a figure. */
  basis?: BfrBasis;
  before: string;
  change: string;
  /** One of the few told in the project's own account. */
  isMain?: true;
}

// Usage only: amounts of money stay out by Aden's decision.
export const BFR_CHANGES: BfrChange[] = [
  {
    date: "October",
    title: "Moved the database to a paid plan",
    result: "Within days it was serving peaks of about 84,000 requests an hour.",
    basis: "Measured",
    before:
      "On launch day about 400 players made roughly 38,000 database requests an hour. That used up the free plan's disk allowance, and the database was down for about four hours.",
    change:
      "I moved it to a paid plan, then started cutting the number of requests. The later peaks included 1,365 finished battles an hour.",
  },
  {
    date: "October",
    title: "Loaded each menu's data in one request",
    result: "The list of a player's units now loads once per page.",
    before:
      "A menu made several database requests before it could show anything. The list of a player's units alone had been read 1.83 million times, about ten times for every battle.",
    change:
      "Each menu's data now comes from a single database function.",
  },
  {
    date: "15 October",
    title: "Made the menus static pages that load the player's data in the browser",
    result: "Server calls fell from about 2.7 million a day to about 300,000.",
    basis: "Measured",
    before: "A server drew every menu screen again each time a player opened one.",
    change:
      "The menus are now files that are the same for everyone, and the browser fills in the player's own data. The game's content is in files too, and each one gets a new name when it changes, so browsers can keep the copies they already have.",
    isMain: true,
  },
  {
    date: "October",
    title: "Made rewards cheaper to write",
    result: "I don't have a figure from after this change.",
    before:
      "About a million rewards had added about 46 GB to the database's write-ahead log, where it records every change it makes.",
    change:
      "The game's log tables now use IDs that go up with time (UUIDv7), and a scheduled job clears old rows in batches while the game is quiet.",
  },
  {
    date: "13 November",
    title: "Shared one copy of the player's data between all the screens",
    result: "About 54% fewer requests, estimated from a review of the code.",
    basis: "Estimate",
    before:
      "The menus and the battle screen each loaded their own copy, and every request writes a line to the database host's log. About 3,200 players were making 3.3 million a day, and the logs went well past what the plan includes.",
    change:
      "The menus and the battle screen now share one copy of the player's data. A finished battle updates that copy from its own reply, a batch of automatic battles saves once at the end, and the battle server talks to the database directly.",
    isMain: true,
  },
  {
    date: "17 November",
    title: "Moved the site and the battle server from Vercel to Cloudflare",
    result: "Page views should stop adding to the bill. I don't have a measured result.",
    basis: "Target",
    before:
      "The site was serving about 50 million web requests in a month, which moved it to a higher-priced tier on Vercel.",
    change:
      "Every page is now a static file on Cloudflare, where serving those is free. The battle server moved to a Cloudflare Worker, and I switched Vercel off.",
    isMain: true,
  },
  {
    date: "18 December",
    title: "Sent each page its first data in one request instead of many",
    result:
      "Aiming for about 25 requests an hour per player, from about 95. Not measured yet.",
    basis: "Target",
    before:
      "After the December release, each player made about 95 requests an hour, up from about 67, and the logs were growing by 3.6 GB a day. The aim for those is 0.8 GB.",
    change:
      "The battle server now collects what a page needs and sends it in one reply. Common actions update the screen from their own reply, and a batch of automatic battles is stored as one row.",
    isMain: true,
  },
];

export const BFR_MAIN_CHANGES = BFR_CHANGES.filter((change) => change.isMain);

export const BFR_CHANGES_NOTE =
  "Measured results were read after the change. Estimates and targets come from my planning notes.";

export const BFR_HOSTING_USAGE: { label: string; used: number; included: number }[] = [
  { label: "Request logs", used: 129, included: 20 },
  { label: "Data sent out", used: 266, included: 250 },
];

export const BFR_HOSTING = {
  title: "What it uses in a month",
  lead: "BFR is free and non-commercial, so I need to keep hosting cheap. In its first month on the paid database plan it went past two of the plan's limits.",
  chart: "One month of database hosting",
  measured: "Measured on Supabase, 14 October to 14 November 2026.",
} as const;

export const BFR_RELEASING = {
  title: "Releasing while people play",
  detail:
    "The last few builds stay available, so a game left open keeps working after a release. It notices the new build and offers to refresh, and the refresh is only required when the game's content has changed. A release waits for the type checks, the tests and a check of the game's content, and then for any database changes to be applied.",
} as const;

export const BFR_STACK_GROUPS: { label: string; items: string[] }[] = [
  {
    label: "Web App",
    items: [
      "Next.js 16 (App Router)",
      "React 19",
      "Tailwind CSS 4",
      "Phaser 3 (battle scene)",
      "TypeScript",
    ],
  },
  {
    label: "Game Engine & Data",
    items: [
      "Pure TypeScript battle engine",
      "Seeded deterministic RNG",
      "zod-validated game content",
      "pnpm monorepo",
    ],
  },
  {
    label: "Backend",
    items: [
      "Supabase Postgres",
      "Row Level Security",
      "security definer RPCs",
      "Supabase Auth (Google + Discord OAuth)",
      "pg_cron",
    ],
  },
  {
    label: "Hosting & Delivery",
    items: ["Cloudflare Workers", "Static export", "Content-hashed JSON"],
  },
  {
    label: "Testing & Release",
    items: ["Vitest (sharded)", "pgTAP database tests", "Biome", "GitHub Actions"],
  },
];

// ─── Services ─────────────────────────────────────────────────────────────────
// How the live game is put together, as of 22 December 2026. Public names only:
// no Worker names, addresses, function names, or anything about catching cheats.

export type BfrPart = "engine" | "site" | "server" | "files" | "database" | "signin";

export type BfrFlow = "moves" | "page-data" | "pages" | "direct" | "account" | "rewards" | "read";

export const BFR_PARTS: Record<BfrPart, { name: string; detail: string }> = {
  engine: {
    name: "Battle engine",
    detail: "Plays the battle on the player's own device. The server has the same engine.",
  },
  site: {
    name: "Site",
    detail: "The menus and the battle screen. They're static pages that fill in the player's data here.",
  },
  server: {
    name: "Battle server",
    detail:
      "Runs the same battle engine to replay finished battles. It also collects the data a page opens with.",
  },
  files: {
    name: "Site files",
    detail: "Pages, art and game content, stored as files. No server code runs to send them.",
  },
  database: {
    name: "Database",
    detail: "Postgres, with every player's units, items and progress.",
  },
  signin: {
    name: "Sign-in",
    detail: "Supabase handles accounts, using the player's Google or Discord login.",
  },
};

/** `from` and `to` are where the arrow starts and points. */
export const BFR_FLOWS: Record<
  BfrFlow,
  { name: string; from: BfrPart; to: BfrPart; isTwoWay?: true; detail: string }
> = {
  moves: {
    name: "Battle moves",
    from: "engine",
    to: "server",
    detail:
      "The browser sends the moves played once a battle ends. Some other actions, such as summoning, go this way too.",
  },
  "page-data": {
    name: "Page data",
    from: "server",
    to: "site",
    detail: "What a page needs to open, sent in one reply since 18 December.",
  },
  pages: {
    name: "Page files",
    from: "files",
    to: "site",
    detail: "Pages, art and game content. The browser keeps copies to use again.",
  },
  direct: {
    name: "Other reads and saves",
    from: "site",
    to: "database",
    isTwoWay: true,
    detail: "The rest goes straight between the browser and the database, such as saving a squad.",
  },
  account: {
    name: "Login",
    from: "site",
    to: "signin",
    isTwoWay: true,
    detail: "Signing in and staying signed in happens between the browser and Supabase.",
  },
  rewards: {
    name: "Rewards",
    from: "server",
    to: "database",
    detail: "After the replay, the battle server saves what the battle earned. It saves the other actions sent to it the same way.",
  },
  read: {
    name: "Player data",
    from: "database",
    to: "server",
    detail: "The battle server reads the battle's starting point, and the data for pages.",
  },
};

export const BFR_SERVICES = {
  title: "How the services connect",
  lead: "The game runs in the player's browser. Cloudflare serves the site and replays battles, and Supabase holds the database and sign-in.",
  hint: "Select a part or an arrow for more.",
} as const;

export const BFR_ARCHITECTURE_NOTES: { title: string; detail: string }[] = [
  {
    title: "The same battle engine in the browser and on the server",
    detail:
      "The engine has no DOM, network, clock or Math.random. Every roll comes from a seeded generator and every outcome is an entry in an event log, so the same code runs in the browser and on the server.",
  },
  {
    title: "Random rolls happen in the database",
    detail:
      "No function a player can call accepts a user id. Summons and drops are rolled inside Postgres, and a battle can be claimed only once.",
  },
  {
    title: "One tab at a time",
    detail:
      "The browser's Web Locks API and a refusal on the server stop the same account being played in two tabs at once.",
  },
];

export const BFR_LINKS = {
  site: { href: "https://rebornbf.com", label: "rebornbf.com" },
  discord: { href: "https://discord.gg/Fz8byyzGf5", label: "discord.gg/Fz8byyzGf5" },
};

// ─── Copy ─────────────────────────────────────────────────────────────────────
// Read by both the window and the page view, so neither can drift.

export const BFR_TITLE = "BFR: Brave Frontier Reborn";

export const BFR_LEAD =
  "Brave Frontier was a mobile RPG that shut down. BFR is a free version of it that runs in the browser, where players collect units, build squads and fight turn-based battles. I was bored and wanted to see what I could make, so I built it on my own and launched it in about a month.";

/** The subject of the project: keeping it running, then what that taught him. */
export const BFR_RUNNING =
  "I also run it on my own, as a live service. The first version was very expensive to run because of how I'd built the site. A server drew every menu again each time a player opened one. By November, about 3,200 players were making 3.3 million requests a day. These are the main changes since launch.";

export const BFR_LESSON =
  "The main thing I've learned is how to package and route data between the frontend and the backend. I had to work out what can be loaded or cached and when, which requests to group, and how the server can handle that without the player seeing any change. I'd never dealt with live traffic before this.";

export const BFR_TOTALS_NOTE = `Players and battles from the game's public stats, ${BFR_TOTALS_DATE}.`;

export const BFR_SNAPSHOT_NOTE = `Read from production on ${BFR_SNAPSHOT_DATE}.`;

export const BFR_GAME =
  "Players sign in with Google or Discord, summon units, build squads, and fight through story areas, trials and dungeons. I also run its Discord server, where I announce maintenance and players report bugs.";

export const BFR_BATTLE = {
  title: "How a battle works",
  lead: "Battles are turn-based, but attacks play out over time. When two hits land on an enemy at the same moment they spark, and each does half as much damage again.",
  fairness:
    "The battle runs at a fixed 60 ticks a second, whatever the screen does, so the same taps always give the same result. The server relies on that when it replays a battle.",
} as const;

export const BFR_TURN: { label: string; value: string }[] = [
  { label: "Order", value: "Each unit acts once, then the enemies do" },
  { label: "Attack", value: "Tap. Hits can drop crystals that charge an ally" },
  { label: "Special", value: "Swipe up once a unit is charged" },
  { label: "Guard", value: "Swipe down" },
  {
    label: "Elements",
    value:
      "Fire beats Earth, Earth beats Thunder, Thunder beats Water, Water beats Fire. Light and Dark beat each other",
  },
];

export const BFR_SOURCE = "The repository is private.";

export const BFR_ACTIVITY_TITLE = "Two weeks of play";

export const BFR_ACTIVITY_NOTE = `From the daily totals BFR publishes at data.rebornbf.com, up to ${BFR_TOTALS_DATE}. Battles include automatic runs. They rise from 18 December, just after expeditions arrived, so the jump doesn't mean twice as many players.`;

export const BFR_REPLAY = {
  title: "How the server checks a battle",
  lead: "When a battle starts, the database stores a copy of the squad and a seed, the number that every random roll comes from. When it ends, the browser sends only the moves. The server plays them again and gives the rewards that its own replay earned.",
  note: "A small model of the idea, made for this page. It isn't the game's code.",
} as const;

// ─── Gameplay video ───────────────────────────────────────────────────────────

export const BFR_GAMEPLAY = {
  src: "/bfr/bfr-gameplay.mp4",
  poster: "/bfr/bfr-gameplay-poster.webp",
  width: 640,
  height: 1128,
  warning: "Contains flashing lights.",
  description:
    "40 seconds, no sound. It opens one unit's page, summons eleven more, then plays a battle that a squad of six wins on the fourth turn.",
} as const;

export const BFR_LAUNCHED = "13 October 2026";

/** Named for reading in a table, where BFR_TO_DATE is named for reading after a number. */
export const BFR_TO_DATE_FACTS = BFR_TO_DATE.map(({ value, label }) => {
  const [name, ...rest] = label.split(", ");
  return {
    label: name.charAt(0).toUpperCase() + name.slice(1),
    value: [value, ...rest].join(", "),
  };
});

// What the Waypoint window and its sheet on the page both say and show.
// The app is private. Never add its address, its repository, a real trip's dates
// or travellers, or where its prices come from. Everything pictured here is the
// demo, a separate copy with a made-up trip.

export type WaypointSection = "overview" | "features" | "design" | "stack";

/** Ids must match guideRegistry.ts. */
export const WAYPOINT_SECTIONS: readonly { id: WaypointSection; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "features", label: "What's in it" },
  { id: "design", label: "Design" },
  { id: "stack", label: "How it's built" },
];

// ─── The demo ─────────────────────────────────────────────────────────────────

/** Without an address the phone shows pictures, and nothing offers to start. */
export const WAYPOINT_DEMO_URL =
  process.env.NEXT_PUBLIC_WAYPOINT_DEMO_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:3130" : "");

/** Opens the phone, and says what will be on it. */
export const WAYPOINT_PHONE_LABEL = WAYPOINT_DEMO_URL ? "Open the phone" : "See the screens";

export type ScreenId = "today" | "plan" | "money" | "ticket";
export type ThemeId = "daylight" | "midnight" | "sea-sky" | "journal";

export interface PhoneScreen {
  id: ScreenId;
  label: string;
  path: string;
  /** Describes the picture. */
  alt: string;
}

export const WAYPOINT_SCREENS: readonly PhoneScreen[] = [
  {
    id: "today",
    label: "Today",
    path: "/",
    alt: "The Today screen on day 12 of 22, in Shanghai. The city's name fills a coloured sign at the top, above a line of stations with Seoul behind and Beijing ahead. Below are a cooking class in 40 minutes and the day's tickets.",
  },
  {
    id: "plan",
    label: "Plan",
    path: "/plan",
    alt: "The Plan screen. The route runs down the page as a metro line, with a station for each city, in that city's colour, and its dates and nights.",
  },
  {
    id: "money",
    label: "Money",
    path: "/money",
    alt: "The Money screen. What's left of the budget is on the sign. Below is a chart of each day's spending, in the colour of the city.",
  },
  {
    id: "ticket",
    label: "Ticket",
    // A booking in the made-up trip.
    path: "/bookings?id=c26e5d46-2c73-4ff0-81f7-fc3bc1193fd7",
    alt: "A train ticket from Shanghai to Beijing, with the station names in Chinese and English, the times, the coach and seats, and buttons that show each person's QR code.",
  },
];

/** `origin` is what each theme is taken from. */
export const WAYPOINT_THEMES: readonly { id: ThemeId; label: string; origin: string }[] = [
  {
    id: "daylight",
    label: "Daylight",
    origin: "White enamel station signs on a platform at noon.",
  },
  {
    id: "midnight",
    label: "Midnight",
    origin: "The platform after the last train, with the signs dimmed.",
  },
  {
    id: "sea-sky",
    label: "Station tiles",
    origin: "Hong Kong's metro, where every station is tiled in its own colour.",
  },
  {
    id: "journal",
    label: "Paper ticket",
    origin: "China's pink paper train tickets. The sign stays pink in every city.",
  },
];

export const getStillSrc = (screen: ScreenId, theme: ThemeId) =>
  `/waypoint/${screen}-${theme}.webp`;

// ─── The account ──────────────────────────────────────────────────────────────

export const WAYPOINT_LEAD =
  "Waypoint is a trip planner for your phone. It keeps the route, calendar, bookings, places, money and prices in one place. It works offline, and it checks fares every day.";

export const WAYPOINT_REASON =
  "I built it to plan a trip with friends. I wanted the planning, the itinerary, the costs and the map tied together in one app that was made to suit us.";

export const WAYPOINT_FOCUS =
  "I'm happy with how the mobile design turned out. It's based on the station signs you'd see on a trip like this one.";

export const WAYPOINT_IDEAS = [
  {
    title: "The trip is a metro line, and every screen is a station on it.",
    detail:
      "The coloured block at the top of a screen is the station's sign, and it says one thing in large letters. Anything in time order, like the route or a day's plan, is drawn as the line.",
  },
  {
    title: "The app's colour is the city you're in.",
    detail:
      "Tokyo is blue, Seoul is red, Shanghai is amber, Beijing is green and Hong Kong is purple. When you get to the next city, the signs and links change colour.",
  },
  {
    title: "There are four themes, each taken from something on the trip.",
    detail:
      "They are station signs in daylight, a platform at night, Hong Kong's tiled stations and China's pink train tickets.",
  },
] as const;

export const WAYPOINT_PRIVACY = WAYPOINT_DEMO_URL
  ? "The app is private, so the demo is a separate copy with a made-up trip. It doesn't save anything you do."
  : "The app is private, so these pictures show a copy with a made-up trip.";

export const WAYPOINT_PARTS = [
  {
    label: "Today",
    value: "Before the trip, what's left to do. During it, where you are, what's next and the day's tickets.",
  },
  { label: "Plan", value: "The route and a calendar of the same trip." },
  {
    label: "Map",
    value: "The route and each day's plans. Tap a button and it shows where you are, with your saved places nearby.",
  },
  { label: "Bookings", value: "Confirmation numbers, addresses, and tickets with their QR codes." },
  { label: "Places", value: "Ideas for each city, which you can put on a day." },
  { label: "Money", value: "The budget, what's been spent, and who owes whom." },
  { label: "Prep", value: "A checklist for entry rules, payments, eSIMs and packing." },
  { label: "Prices", value: "Fares and places to stay, with how their prices have changed." },
  {
    label: "Offline",
    value: "The main screens are saved on the phone. An expense you add is sent once you're back online.",
  },
] as const;

export const WAYPOINT_THEMES_LEAD =
  "This is the same screen in each theme. A theme can change the colours, the corners and what the sign is made of. The layout and the way you get around stay the same.";

export const WAYPOINT_DETAILS = [
  {
    title: "Names in both scripts",
    detail:
      "A city's name on a sign has its local script beside it, like Shanghai 上海, so you can match it to the signs around you.",
  },
  {
    title: "Local time",
    detail: "A 09:40 train from Shanghai is shown as 09:40 in Shanghai, wherever you are when you look.",
  },
  {
    title: "One hand",
    detail:
      "The tabs are at the bottom, beside a large Add button that never moves. It adds whatever fits the screen you're on, such as an expense on Money.",
  },
  {
    title: "Type",
    detail:
      "The signs use Radio Canada Big and everything else uses Radio Canada. Both come with the app, so they load offline and don't rely on Google, which is blocked in China.",
  },
] as const;

export const WAYPOINT_BUILT_LEAD =
  "It's a website you add to your phone's home screen, so it opens full screen like any other app.";

export const WAYPOINT_NOTES = [
  {
    title: "The city's colour",
    detail:
      "The server marks the page with the current city before sending it, and CSS does the rest. The right colour is there from the start, with no script involved.",
  },
  {
    title: "Contrast",
    detail:
      "A test checks that text is readable in every theme and every city's colour. A new theme has to pass it.",
  },
  {
    title: "Undo",
    detail:
      "A change shows at once and saves in the background. You can undo a delete, so it only asks you to confirm things that can't be undone.",
  },
] as const;

export const WAYPOINT_STACK = [
  { label: "App", items: ["Next.js", "React", "TypeScript", "Tailwind CSS"] },
  { label: "Data", items: ["Postgres"] },
  { label: "Map", items: ["Leaflet", "MapLibre", "OpenFreeMap"] },
  { label: "On the phone", items: ["A service worker for offline use", "Web push for notifications"] },
] as const;

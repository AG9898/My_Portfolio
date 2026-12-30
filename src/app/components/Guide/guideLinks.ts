// ─── Guide links ──────────────────────────────────────────────────────────────
// Every outside address the guide may offer, as a button and never by itself.
// All of them are already on a page. Waypoint has none: the app is private. A
// reply can also point at a page on Glass Atlas. Any other address is refused.

import { BFR_LINKS } from "@/app/bfr/bfrData";
import { BUDDY_LINKS } from "@/app/buddy/buddyData";
import { CLOO_LINKS } from "@/app/cloo/clooData";
import { CONTACT_LINKS } from "@/app/contact/contactData";
import { GLASS_ATLAS_LINKS } from "@/app/glass-atlas/glassAtlasData";
import { PIGEON_GITHUB } from "@/app/pigeoncoop/pigeonData";
import { WEATHER_LINKS } from "@/app/weather/weatherData";
import type { GuidePlace } from "./guideActions";

export interface GuideLink extends Pick<GuidePlace, "app" | "section"> {
  id: string;
  /** The words on the button. */
  label: string;
  url: string;
}

function contact(label: string) {
  const link = CONTACT_LINKS.find((candidate) => candidate.label === label);
  if (!link) throw new Error(`No contact link called ${label}`);
  return link.href;
}

/** `app` and `section` are where the address is shown. */
export const GUIDE_LINKS = [
  { id: "email", label: "Email me", url: contact("Email"), app: "contact", section: "paths" },
  { id: "github", label: "My GitHub", url: contact("GitHub"), app: "contact", section: "paths" },
  { id: "linkedin", label: "My LinkedIn", url: contact("LinkedIn"), app: "contact", section: "paths" },
  { id: "bfr-site", label: "Play BFR", url: BFR_LINKS.site.href, app: "bfr", section: "links" },
  { id: "bfr-discord", label: "BFR's Discord", url: BFR_LINKS.discord.href, app: "bfr", section: "links" },
  { id: "weather-site", label: "Weather & Wellness site", url: WEATHER_LINKS.site.href, app: "weather", section: "links" },
  { id: "pigeoncoop-github", label: "PigeonCoop on GitHub", url: PIGEON_GITHUB.href, app: "pigeoncoop", section: "links" },
  { id: "cloo-github", label: "Cloo on GitHub", url: CLOO_LINKS.github.href, app: "cloo", section: "status" },
  { id: "glass-atlas-site", label: "Glass Atlas", url: GLASS_ATLAS_LINKS.site.href, app: "glass-atlas", section: "links" },
  { id: "glass-atlas-github", label: "Glass Atlas on GitHub", url: GLASS_ATLAS_LINKS.github.href, app: "glass-atlas", section: "links" },
  { id: "buddy-npm", label: "buddy on npm", url: BUDDY_LINKS.npm.href, app: "buddy", section: "links" },
  { id: "buddy-github", label: "buddy on GitHub", url: BUDDY_LINKS.github.href, app: "buddy", section: "links" },
] as const satisfies readonly GuideLink[];

export type GuideLinkId = (typeof GUIDE_LINKS)[number]["id"];

/** A button under a reply. */
export interface GuideLinkButton {
  label: string;
  url: string;
}

export const GLASS_ATLAS = new URL(GLASS_ATLAS_LINKS.site.href);
/** Pages of Glass Atlas that its own answers link to without a domain. */
const GLASS_ATLAS_PATH = /^\/(?:notes\/[a-z0-9-]+|how-it-works)$/;
const MAX_BUTTONS = 4;
const MAX_LABEL_LENGTH = 80;

/** The address to link to, or null when it isn't one the guide may offer. */
export function getAllowedUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  let url: URL;
  try {
    url = GLASS_ATLAS_PATH.test(value) ? new URL(value, GLASS_ATLAS) : new URL(value);
  } catch {
    return null;
  }
  const listed = GUIDE_LINKS.find((link) => new URL(link.url).href === url.href);
  if (listed) return listed.url;
  const isGlassAtlas = url.protocol === "https:" && url.host === GLASS_ATLAS.host;
  return isGlassAtlas && !url.username && !url.password ? url.href : null;
}

/** The buttons for a reply's links. Anything that isn't allowed is left out. */
export function parseGuideLinks(value: unknown): GuideLinkButton[] {
  if (!Array.isArray(value)) return [];
  const buttons: GuideLinkButton[] = [];
  for (const item of value as unknown[]) {
    const { label, url } = Object(item) as { label?: unknown; url?: unknown };
    const allowed = getAllowedUrl(url);
    if (!allowed || typeof label !== "string" || !label.trim()) continue;
    if (buttons.some((button) => button.url === allowed)) continue;
    buttons.push({ label: label.trim().slice(0, MAX_LABEL_LENGTH), url: allowed });
  }
  return buttons.slice(0, MAX_BUTTONS);
}

/** Web pages open in a new tab. An email address opens the mail app. */
export const getLinkProps = (url: string) =>
  url.startsWith("https:")
    ? { href: url, target: "_blank", rel: "noopener noreferrer" }
    : { href: url };

/** The buttons for a written answer. */
export function getLinkButtons(ids: readonly GuideLinkId[] = []): GuideLinkButton[] {
  return GUIDE_LINKS.filter(({ id }) => ids.includes(id)).map(({ label, url }) => ({ label, url }));
}

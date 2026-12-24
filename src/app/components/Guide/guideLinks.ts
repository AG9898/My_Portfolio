// ─── Guide links ──────────────────────────────────────────────────────────────
// Every outside address the guide may offer, as a button and never by itself.
// All of them are already on a page. Waypoint has none: the app is private.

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

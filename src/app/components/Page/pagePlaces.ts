// ─── Page places ──────────────────────────────────────────────────────────────
// Where each app and section of the guide registry lives on the page. Ids double
// as link targets, so /page#bfr-scaling works. Several sections can share a
// place; a section missing from this list is a type error.

import type { AppId } from "../appMetadata";
import type { GuidePlace } from "../Guide/guideActions";
import { GUIDE_REGISTRY } from "../Guide/guideRegistry";
import { PAGE_PATH } from "../View/viewScript";

interface PagePlace {
  id: string;
  sections: Readonly<Record<string, string>>;
}

export const PAGE_PLACES: Record<AppId, PagePlace> = {
  home: { id: "top", sections: {} },
  projects: {
    id: "projects",
    sections: {
      all: "projects",
      frontend: "bfr",
      "agent-tools": "pigeoncoop",
      "client-work": "weather",
    },
  },
  bfr: {
    id: "bfr",
    sections: {
      overview: "bfr",
      battle: "bfr-battle",
      activity: "bfr-activity",
      scaling: "bfr-scaling",
      stack: "bfr-stack",
      links: "bfr",
    },
  },
  weather: {
    id: "weather",
    sections: {
      overview: "weather",
      task: "weather-task",
      features: "weather-features",
      stack: "weather-stack",
      links: "weather",
    },
  },
  waypoint: {
    id: "waypoint",
    sections: {
      overview: "waypoint",
      features: "waypoint-features",
      design: "waypoint-design",
      stack: "waypoint-stack",
    },
  },
  pigeoncoop: {
    id: "pigeoncoop",
    sections: {
      overview: "pigeoncoop",
      inspector: "pigeoncoop-inspector",
      features: "pigeoncoop-features",
      stack: "pigeoncoop-stack",
      links: "pigeoncoop",
    },
  },
  cloo: {
    id: "cloo",
    sections: {
      workspace: "cloo",
      overview: "cloo",
      features: "cloo-features",
      stack: "cloo-stack",
      status: "cloo-status",
    },
  },
  "glass-atlas": {
    id: "glass-atlas",
    sections: {
      overview: "glass-atlas",
      about: "glass-atlas-about",
      map: "glass-atlas-map",
      stack: "glass-atlas-stack",
      links: "glass-atlas",
    },
  },
  buddy: {
    id: "buddy",
    sections: {
      overview: "buddy",
      features: "buddy-features",
      stack: "buddy-stack",
      links: "buddy-links",
    },
  },
  about: {
    id: "about",
    sections: {
      about: "about",
      "my-path": "about-my-path",
      "how-i-work": "about-how-i-work",
      "interface-craft": "about-interface-craft",
      "what-i-value": "about-what-i-value",
    },
  },
  cv: {
    id: "cv",
    sections: {
      experience: "cv-experience",
      education: "cv-education",
      projects: "projects",
      skills: "cv-skills",
    },
  },
  contact: { id: "contact", sections: { paths: "contact" } },
};

export function getPlaceId({ app, section }: GuidePlace) {
  const place = PAGE_PLACES[app];
  return (section && place.sections[section]) || place.id;
}

export function getPageUrl(place: GuidePlace) {
  const id = getPlaceId(place);
  return id === PAGE_PLACES.home.id ? PAGE_PATH : `${PAGE_PATH}#${id}`;
}

/**
 * Marks an element as the place a section is read. The attribute is how the page
 * knows which window matches the part being read.
 */
export function placeProps(app: AppId, section?: string) {
  return {
    id: getPlaceId({ app, section }),
    "data-place": section ? `${app}/${section}` : app,
  };
}

export function parsePlaceAttribute(value: string | undefined): GuidePlace | null {
  const [app, section] = (value ?? "").split("/");
  if (!Object.hasOwn(GUIDE_REGISTRY, app)) return null;
  return { app: app as AppId, section: section || undefined };
}

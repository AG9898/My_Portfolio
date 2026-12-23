// Titles and descriptions for search results and link previews. The words come
// from the same data as the site.

import type { Metadata } from "next";
import { INTRO } from "./homeData";
import { PROJECTS } from "./projects/projectsData";
import type { AppId } from "./components/appMetadata";

export const SITE_URL = "https://adenguo.com";
export const SITE_TITLE = "Aden Guo Portfolio";
export const SITE_DESCRIPTION = INTRO.what;

/** A project's own address previews as that project, not as the whole site. */
export function getProjectMetadata(app: AppId): Metadata {
  const project = PROJECTS.find((candidate) => candidate.app === app);
  if (!project) return {};
  const title = `${project.name}, by Aden Guo`;
  const description = project.summary;
  const images = [{ url: "/og-image.png", width: 1200, height: 630 }];
  return {
    title,
    description,
    openGraph: { title, description, images },
    twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
  };
}

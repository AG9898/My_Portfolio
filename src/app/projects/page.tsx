"use client";

import { useState } from "react";
import { ArrowUpRight, LayoutGrid, List, Search, X } from "lucide-react";
import AppIcon from "@/app/components/AppIcon";
import { useWindowSection } from "@/app/components/View/SiteNavigator";
import { SectionMenu, SourceList } from "@/app/components/WindowContent/SectionNav";
import { useOpenApp } from "@/app/components/WindowManager/useOpenApp";
import { PROJECTS, type Category, type Project } from "./projectsData";

type Shelf = Category | "all";
type View = "icons" | "list";

const SHELVES: { id: Shelf; label: string }[] = [
  { id: "all", label: "All projects" },
  { id: "frontend", label: "Frontend" },
  { id: "agent-tools", label: "Agent Tools" },
  { id: "client-work", label: "Client Work" },
];

const VIEWS: { id: View; label: string; Icon: typeof List }[] = [
  { id: "icons", label: "Show as icons", Icon: LayoutGrid },
  { id: "list", label: "Show as a list", Icon: List },
];

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const onShelf = (shelf: Shelf) =>
  shelf === "all" ? PROJECTS : PROJECTS.filter((project) => project.category === shelf);

const shelvesWithCounts = SHELVES.map((shelf) => ({
  ...shelf,
  count: onShelf(shelf.id).length,
}));

function matches(project: Project, query: string) {
  const text = [
    project.name,
    project.kind,
    project.status,
    project.summary,
    project.description,
    ...project.stack,
  ]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

function ProjectLink({ project }: { project: Project }) {
  if (!project.link) return null;
  return (
    <a
      href={project.link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${project.linkLabel}: ${project.name}, in a new tab`}
      className={`inline-flex items-center gap-0.5 rounded-sm text-[13px] font-medium text-tint-ink hover:underline ${FOCUS}`}
    >
      {project.linkLabel}
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}

export default function Projects() {
  const openApp = useOpenApp();
  const [shelf, setShelf] = useState<Shelf>("all");
  const [view, setView] = useState<View>("icons");
  const [query, setQuery] = useState("");

  function openShelf(next: Shelf) {
    setShelf(next);
    setQuery("");
  }
  useWindowSection("projects", shelf, (section) => openShelf(section as Shelf));

  const shown = onShelf(shelf).filter((project) => matches(project, query.trim()));

  return (
    <div className="win-container relative flex h-full flex-col overflow-hidden bg-paper text-ink">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-rule bg-bar px-3">
        <SectionMenu
          label="Projects to show"
          sections={SHELVES}
          active={shelf}
          onSelect={openShelf}
          className="shrink-0 win-lg:hidden"
        />
        <div
          role="group"
          aria-label="View"
          className="flex shrink-0 rounded-lg bg-[var(--color-control-hover)] p-0.5"
        >
          {VIEWS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={`flex h-6 w-8 items-center justify-center rounded-md ${FOCUS} ${
                view === id
                  ? "bg-paper text-ink shadow-[0_1px_3px_rgba(0,0,0,0.25)]"
                  : "text-ink-soft hover:text-ink"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
        </div>
        <label className="relative ml-auto flex w-full min-w-0 max-w-[220px] items-center">
          <span className="sr-only">Search projects</span>
          <Search
            className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-ink-soft"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            className={`h-7 w-full min-w-0 rounded-md border border-rule bg-paper pl-7 pr-7 text-[13px] text-ink placeholder:text-ink-soft ${FOCUS}`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className={`absolute right-1 rounded p-1 text-ink-soft hover:text-ink ${FOCUS}`}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </label>
      </div>

      <div className="flex min-h-0 flex-1">
        <SourceList
          label="Projects to show"
          sections={shelvesWithCounts}
          active={shelf}
          onSelect={openShelf}
        />

        <div className="relative min-w-0 flex-1 overflow-y-auto px-3 pb-6 pt-4 win-md:px-5">
          <h1 className="sr-only">Projects</h1>
          <p className="sr-only" aria-live="polite">
            {shown.length} {shown.length === 1 ? "project" : "projects"}
          </p>

          {shown.length === 0 && (
            <div className="px-4 py-16 text-center text-[14px]">
              <p>Nothing here matches &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                onClick={() => openShelf("all")}
                className={`mt-2 rounded-sm font-medium text-tint-ink underline underline-offset-[3px] ${FOCUS}`}
              >
                Show all projects
              </button>
            </div>
          )}

          {view === "icons" && (
            <ul className="grid gap-x-3 gap-y-4 win-sm:grid-cols-2 win-lg:grid-cols-3">
              {shown.map((project) => (
                <li key={project.app}>
                  <button
                    type="button"
                    onClick={() => openApp(project.app)}
                    className={`flex h-full w-full flex-col items-center rounded-xl px-3 pb-3 pt-4 text-center hover:bg-[var(--color-control-hover)] ${FOCUS}`}
                  >
                    <AppIcon
                      app={project.app}
                      size={104}
                      className="drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]"
                    />
                    <span className="mt-3 text-[14px] font-semibold">{project.name}</span>
                    <span className="mt-1 max-w-[30ch] text-[13px] leading-[1.45] text-ink-soft">
                      {project.summary}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {view === "list" && (
            <ul className="divide-y divide-rule">
              {shown.map((project) => (
                <li key={project.app} className="flex gap-4 py-4 first:pt-1">
                  <AppIcon app={project.app} size={48} />
                  <div className="min-w-0 flex-1 text-[13px] leading-[1.5]">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 className="min-w-0 text-[14px] font-semibold">
                        <button
                          type="button"
                          onClick={() => openApp(project.app)}
                          className={`rounded-sm text-left hover:underline ${FOCUS}`}
                        >
                          {project.name}
                        </button>
                      </h2>
                      <ProjectLink project={project} />
                    </div>
                    <p className="text-ink-soft">
                      {project.kind}. {project.status}.
                    </p>
                    <p className="mt-1.5 max-w-[64ch]">{project.description}</p>
                    <p className="mt-1.5 text-ink-soft">Built with {project.stack.join(", ")}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

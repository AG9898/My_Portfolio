// ─── Guide content check ──────────────────────────────────────────────────────
// The last look before /guide-content.json is published. Text here comes from
// typed data that a person can edit in a hurry, so anything private, any amount
// of money and any address not already on a page stops the build.

import resume from "@/data/resume";
import { displayUrl } from "../CV/resumeFormat";
import type { GuideContent } from "./guideContent";

/** Glass Atlas checks the file against the same numbers. */
export const GUIDE_LIMITS = {
  fileBytes: 100_000,
  sectionChars: 8_000,
  summaryChars: 400,
  labelChars: 60,
  questionChars: 120,
  answerChars: 600,
  tourSteps: 8,
  links: 30,
  questions: 12,
  tours: 3,
} as const;

/** Written on a page without being links. The second is buddy's, on your own PC. */
const NAMED_ADDRESSES = ["data.rebornbf.com", "127.0.0.1:7777"];

/** Look like addresses and aren't. Names that end in .js are always let through. */
const NOT_ADDRESSES = ["Math.random"];

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const ADDRESS =
  /(?:https?:\/\/|mailto:)?(?:\blocalhost(?=[:/])|\b\d{1,3}(?:\.\d{1,3}){3}\b|\b[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d-]+)*\.[a-z]{2,}\b)(?::\d+)?(?:\/[^\s"',)]*)?/gi;
const PHONE =
  /\+\d[\d\s().-]{7,}\d|(?:\(\d{3}\)|\b\d{3})[\s.-]?\d{3}[\s.-]?\d{4}\b|\b\d{3}[.-]\d{4}\b/;
const MONEY =
  /[$€£¥₩]\s?\d|\b(?:USD|CAD|EUR|GBP)\s?\d|\b\d[\d,.]*\s?(?:k\s?)?(?:dollars?|cents?|bucks|euros?|USD|CAD|EUR|GBP)\b/i;
const POSTAL_CODE = /\b[A-Z]\d[A-Z] ?\d[A-Z]\d\b/;

const digitsOf = (text: string) => text.replace(/\D/g, "");

const normalizeAddress = (address: string) =>
  displayUrl(address.replace(/[.,;:]+$/, "")).replace(/^www\./, "").toLowerCase();

/** Why a piece of text must not be published, or nothing when it may be. */
export function findPrivateText(text: string, publicAddresses: readonly string[]): string[] {
  const problems: string[] = [];
  const phone = digitsOf(resume.basics.phone ?? "");
  if ((phone && digitsOf(text).includes(phone)) || PHONE.test(text)) problems.push("a phone number");
  if (MONEY.test(text)) problems.push("an amount of money");
  if (POSTAL_CODE.test(text)) problems.push("a postal code");

  for (const email of text.match(EMAIL) ?? []) {
    if (email !== resume.basics.email) problems.push(`an email address (${email})`);
  }
  const allowed = new Set([...publicAddresses, ...NAMED_ADDRESSES].map(normalizeAddress));
  for (const address of text.replace(EMAIL, "").match(ADDRESS) ?? []) {
    if (/\.js$/i.test(address) || NOT_ADDRESSES.includes(address)) continue;
    if (!allowed.has(normalizeAddress(address))) {
      problems.push(`an address that isn't published (${address})`);
    }
  }
  return problems;
}

/** Every string in the file, with a path to find it by. */
function getStrings(value: unknown, path = ""): { path: string; text: string }[] {
  if (typeof value === "string") return [{ path, text: value }];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]: [string, unknown]) => {
    const isNamed = typeof child === "object" && child !== null && "id" in child;
    return getStrings(child, `${path}/${isNamed ? child.id : key}`);
  });
}

export function findProblems(content: GuideContent): string[] {
  const problems: string[] = [];
  const limit = (what: string, size: number, max: number) => {
    if (size > max) problems.push(`${what} is ${size}, over the limit of ${max}`);
  };

  const { apps, links, questions, tours, site } = content;
  const publicAddresses = [site, ...links.map((link) => link.url)];
  for (const { path, text } of getStrings(content)) {
    // The email link is the one address with words in it.
    const isPublicLink = path.startsWith("/links/") && path.endsWith("/url");
    if (isPublicLink && /^mailto:/.test(text)) {
      if (!text.startsWith(`mailto:${resume.basics.email}?`)) problems.push(`${path}: another email`);
      continue;
    }
    if (isPublicLink && !text.startsWith("https://")) problems.push(`${path}: not an https address`);
    problems.push(...findPrivateText(text, publicAddresses).map((found) => `${path}: ${found}`));
  }

  for (const app of apps) {
    limit(`${app.id} summary`, app.summary.length, GUIDE_LIMITS.summaryChars);
    for (const { id, text } of app.sections) {
      if (!text) problems.push(`${app.id}/${id} has no text`);
      limit(`${app.id}/${id}`, text.length, GUIDE_LIMITS.sectionChars);
    }
  }
  for (const { id, label } of [...apps, ...apps.flatMap((app) => app.sections), ...links]) {
    limit(`${id} label`, label.length, GUIDE_LIMITS.labelChars);
  }
  for (const { id, question, answer } of questions) {
    limit(`${id} question`, question.length, GUIDE_LIMITS.questionChars);
    limit(`${id} answer`, answer.length, GUIDE_LIMITS.answerChars);
  }
  for (const { id, question, steps } of tours) {
    limit(`${id} question`, question.length, GUIDE_LIMITS.questionChars);
    limit(`${id} steps`, steps.length, GUIDE_LIMITS.tourSteps);
    steps.forEach((step) => limit(`${id} stop`, step.say.length, GUIDE_LIMITS.answerChars));
  }
  limit("links", links.length, GUIDE_LIMITS.links);
  limit("questions", questions.length, GUIDE_LIMITS.questions);
  limit("tours", tours.length, GUIDE_LIMITS.tours);
  limit("file", new TextEncoder().encode(JSON.stringify(content)).length, GUIDE_LIMITS.fileBytes);
  return problems;
}

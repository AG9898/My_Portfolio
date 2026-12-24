// ─── Guide failures ───────────────────────────────────────────────────────────
// Everything that can end an answer early, and the words for each.

const PLAIN_REASONS = [
  "offline",
  "unreachable",
  "unavailable",
  "no-answer",
  "cut-off",
  "stopped",
  "reloaded",
  "not-deleted",
] as const;
type PlainReason = (typeof PLAIN_REASONS)[number];

export type GuideFailure =
  | { reason: "limit"; limit?: number; resetAt?: string }
  | { reason: PlainReason };

const MESSAGES: Record<PlainReason, string> = {
  offline: "You're offline, so your question wasn't sent.",
  unreachable:
    "I couldn't reach the assistant. It could be your connection, or the assistant could be down.",
  unavailable: "The assistant isn't working right now. Try again in a few minutes.",
  "no-answer": "The assistant didn't manage to answer that.",
  "cut-off": "The answer was cut off before the end.",
  stopped: "You stopped this answer.",
  reloaded: "The page was reloaded before the answer finished.",
  "not-deleted":
    "The conversation couldn't be deleted, so it's still here. Try starting over again in a moment.",
};

/** `limit` and `resetAt` as they came from the API, so they can be anything. */
export function getLimitFailure(body: unknown): GuideFailure {
  const { limit, resetAt } = Object(body) as { limit?: unknown; resetAt?: unknown };
  return {
    reason: "limit",
    ...(typeof limit === "number" && { limit }),
    ...(typeof resetAt === "string" && { resetAt }),
  };
}

export function parseFailure(value: unknown): GuideFailure | null {
  const { reason } = Object(value) as { reason?: unknown };
  if (reason === "limit") return getLimitFailure(value);
  const known = PLAIN_REASONS.find((candidate) => candidate === reason);
  return known ? { reason: known } : null;
}

/** A browser gives no reason when a request fails, only whether it is online. */
export const getConnectionFailure = (): GuideFailure => ({
  reason: navigator.onLine === false ? "offline" : "unreachable",
});

/** Some of the answer had arrived, and its last words can be missing. */
export const endsAnswer = ({ reason }: GuideFailure) => reason === "stopped" || reason === "cut-off";

/** Asking the same thing again could work. */
export const canRetry = ({ reason }: GuideFailure) =>
  reason !== "limit" && reason !== "not-deleted";

/** The visitor ran into something, so offer the answers that need no assistant. */
export const needsSuggestions = ({ reason }: GuideFailure) =>
  reason !== "stopped" && reason !== "reloaded" && reason !== "not-deleted";

export function describeFailure(failure: GuideFailure, now = new Date()): string {
  if (failure.reason !== "limit") return MESSAGES[failure.reason];

  const used = `You've used all ${failure.limit ? `${failure.limit} ` : "your "}messages for today.`;
  // Rounded up, so the guide is never still closed at the minute shown.
  const minute = 60_000;
  const reset = new Date(Math.ceil(Date.parse(failure.resetAt ?? "") / minute) * minute);
  if (!(reset > now)) return `${used} You can ask more within 24 hours.`;

  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  let day = `on ${reset.toLocaleDateString("en", { month: "long", day: "numeric" })}`;
  if (reset.toDateString() === now.toDateString()) day = "today";
  if (reset.toDateString() === tomorrow.toDateString()) day = "tomorrow";
  const time = reset.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" });
  return `${used} You can ask more ${day} at ${time}.`;
}

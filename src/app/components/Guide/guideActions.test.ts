import { describe, expect, it } from "vitest";
import { parseGuideAction, parsePlace } from "./guideActions";

describe("parseGuideAction", () => {
  it("rebuilds open from the registry", () => {
    const reply = { type: "open", app: "bfr", section: "scaling", spot: "chart", selector: "body" };
    expect(parseGuideAction(reply)).toEqual({
      type: "open",
      app: "bfr",
      section: "scaling",
      spot: "chart",
    });
    expect(parseGuideAction({ type: "open", app: "home" })).toEqual({ type: "open", app: "home" });
  });

  it("drops an unknown section or spot, and refuses an unknown app", () => {
    expect(parseGuideAction({ type: "open", app: "bfr", section: "secrets" })).toEqual({
      type: "open",
      app: "bfr",
    });
    // A real spot, in another section.
    expect(parseGuideAction({ type: "open", app: "bfr", section: "battle", spot: "chart" })).toEqual(
      { type: "open", app: "bfr", section: "battle" }
    );
    expect(parseGuideAction({ type: "open", app: "bfr", spot: "chart" })).toEqual({
      type: "open",
      app: "bfr",
    });
    expect(parseGuideAction({ type: "open", app: "techy" })).toBeNull();
    expect(parseGuideAction({ type: "open" })).toBeNull();
  });

  it("compares two different apps", () => {
    const left = { app: "pigeoncoop", section: "stack" };
    const right = { app: "cloo", section: "workspace" };
    expect(parseGuideAction({ type: "compare", left, right })).toEqual({
      type: "compare",
      left,
      right,
    });
    expect(parseGuideAction({ type: "compare", left, right: { app: "pigeoncoop" } })).toBeNull();
    expect(parseGuideAction({ type: "compare", left, right: { app: "techy" } })).toBeNull();
    expect(parseGuideAction({ type: "compare", left })).toBeNull();
  });

  it("closes a known app", () => {
    expect(parseGuideAction({ type: "close", app: "cloo", section: "status" })).toEqual({
      type: "close",
      app: "cloo",
    });
    expect(parseGuideAction({ type: "close", app: "techy" })).toBeNull();
    expect(parseGuideAction({ type: "close" })).toBeNull();
  });

  it("switches view, with or without a place", () => {
    expect(parseGuideAction({ type: "view", view: "page", app: "cv", section: "skills" })).toEqual({
      type: "view",
      view: "page",
      place: { app: "cv", section: "skills" },
    });
    expect(parseGuideAction({ type: "view", view: "desktop", app: "techy" })).toEqual({
      type: "view",
      view: "desktop",
      place: undefined,
    });
    expect(parseGuideAction({ type: "view", view: "admin" })).toBeNull();
    expect(parseGuideAction({ type: "view", app: "cv" })).toBeNull();
  });

  it("keeps the good stops of a tour", () => {
    const stops = [
      { app: "bfr", section: "scaling", spot: "chart", say: "One" },
      { app: "techy", say: "Unknown" },
      { app: "cv" },
      null,
      { app: "contact", say: "Two" },
    ];
    expect(parseGuideAction({ type: "tour", steps: stops })).toEqual({
      type: "tour",
      steps: [stops[0], stops[4]],
    });
    expect(parseGuideAction({ type: "tour", steps: [stops[0]] })).toBeNull();
    expect(parseGuideAction({ type: "tour", steps: "bfr" })).toBeNull();
    expect(parseGuideAction({ type: "tour" })).toBeNull();
  });

  it("limits a tour's length and its words", () => {
    const steps = Array.from({ length: 20 }, () => ({ app: "bfr", say: "a".repeat(2000) }));
    const tour = parseGuideAction({ type: "tour", steps });
    if (tour?.type !== "tour") throw new Error("Expected a tour");
    expect(tour.steps).toHaveLength(8);
    expect(tour.steps[0].say).toHaveLength(600);
  });

  it.each(["__proto__", "constructor", "toString", "hasOwnProperty"])("ignores %s", (name) => {
    expect(parseGuideAction({ type: name })).toBeNull();
    expect(parseGuideAction({ type: "open", app: name })).toBeNull();
    expect(parseGuideAction({ type: "close", app: name })).toBeNull();
    expect(parseGuideAction({ type: "view", view: name })).toBeNull();
    expect(parseGuideAction({ type: "open", app: "bfr", section: name, spot: name })).toEqual({
      type: "open",
      app: "bfr",
    });
    expect(parsePlace({ app: "bfr", section: "scaling", spot: name })).toEqual({
      app: "bfr",
      section: "scaling",
    });
  });

  it("does not read fields from a prototype set in the JSON", () => {
    const reply: unknown = JSON.parse('{"__proto__": {"type": "open", "app": "bfr"}}');
    expect(parseGuideAction(reply)).toBeNull();
  });

  it.each([null, undefined, "open", 1, [], [{ type: "open", app: "bfr" }], {}])(
    "refuses %j",
    (value) => {
      expect(parseGuideAction(value)).toBeNull();
    }
  );
});

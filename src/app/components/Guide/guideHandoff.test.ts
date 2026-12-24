// The script is a string in the page, so it is run here as the browser would.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../../../next.config.js";
import { HANDOFF_SCRIPT } from "./guideHandoff";

const CODE = "0123456789abcdef0123456789abcdef";

/** Opens an address, and gives what is left in the address bar. */
function arrive(path: string, replaceState?: () => void) {
  const page: { guideHandoff?: string } = {};
  let address = `https://adenguo.com${path}`;
  const history = {
    state: null,
    replaceState: replaceState ?? ((_state: unknown, _title: string, url: string) => void (address = url)),
  };
  new Function("window", "location", "history", HANDOFF_SCRIPT)(page, { href: address }, history);
  vi.stubGlobal("window", page);
  return address.replace("https://adenguo.com", "");
}

let handoff: typeof import("./guideHandoff");
beforeEach(async () => {
  vi.resetModules();
  handoff = await import("./guideHandoff");
});
afterEach(() => vi.unstubAllGlobals());

describe("a code in the address", () => {
  it.each([
    [`/bfr?handoff=${CODE}`, "/bfr"],
    [`/bfr#handoff=${CODE}`, "/bfr"],
    [`/?handoff=${CODE}`, "/"],
    [`/page?a=1&handoff=${CODE}&b=2#weather`, "/page?a=1&b=2#weather"],
    [`/bfr?handoff=${CODE}&handoff=other`, "/bfr"],
  ])("%s becomes %s, and can be taken once", (path, left) => {
    expect(arrive(path)).toBe(left);
    expect(handoff.wasHandedOver()).toBe(true);
    expect(window).not.toHaveProperty("guideHandoff");
    expect(handoff.takeHandoffCode()).toBe(CODE);
    expect(handoff.takeHandoffCode()).toBeNull();
    expect(handoff.wasHandedOver()).toBe(true);
  });

  it.each(["/bfr", "/page#bfr-stack", "/page?a=1#handoffs"])("%s is left alone", (path) => {
    const replaceState = vi.fn();
    arrive(path, replaceState);
    expect(replaceState).not.toHaveBeenCalled();
    expect(handoff.wasHandedOver()).toBe(false);
    expect(handoff.takeHandoffCode()).toBeNull();
  });

  it("is removed when it is empty, and is no handoff", () => {
    expect(arrive("/bfr?handoff=")).toBe("/bfr");
    expect(handoff.wasHandedOver()).toBe(false);
  });

  it("isn't in the referrer of the page's first requests", async () => {
    const rules = await nextConfig.headers();
    const last = rules
      .filter(({ source }: { source: string }) => source === "/(.*)")
      .flatMap(({ has, headers }: { has?: unknown; headers: { key: string; value: string }[] }) =>
        headers.filter(({ key }) => key === "Referrer-Policy").map(({ value }) => ({ has, value }))
      )
      .pop();
    expect(last).toEqual({ has: [{ type: "query", key: "handoff" }], value: "origin" });
  });
});

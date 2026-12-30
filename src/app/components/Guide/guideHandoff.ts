// ─── Guide handoff ────────────────────────────────────────────────────────────
// Someone who comes from the chat on Glass Atlas has a code in the address, which
// can be exchanged once, within five minutes, for their conversation.

declare global {
  interface Window {
    /** Left by HANDOFF_SCRIPT, and gone once it has been taken. */
    guideHandoff?: string;
  }
}

/**
 * Runs first in <head>, so the code is out of the address before the router or
 * any other script can read it. `/bfr#handoff=<code>` is the better link, because
 * a browser never sends that part. `/bfr?handoff=<code>` works too.
 */
export const HANDOFF_SCRIPT = `(function(){try{var u=new URL(location.href),h=/^#handoff=([\\w-]+)$/.exec(u.hash),c=u.searchParams.get("handoff");if(h){c=h[1];u.hash=""}if(c===null)return;u.searchParams.delete("handoff");history.replaceState(history.state,"",u.href);if(c)window.guideHandoff=c}catch(e){}})()`;

/** The code, the first time this is called. */
export function takeHandoffCode(): string | null {
  const code = window.guideHandoff ?? null;
  delete window.guideHandoff;
  return code;
}

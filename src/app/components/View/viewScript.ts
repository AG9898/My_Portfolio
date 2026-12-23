// The two inline scripts that settle the view before React runs, and the values
// they share with viewState.ts. Apart from it because the root layout is a
// server component.

export const PAGE_PATH = "/page";
export const VIEW_KEY = "portfolio-view";
export const WIDE_QUERY = "(min-width: 768px)";

/** Runs in <head>. Without scripts nothing is set, and CSS shows the page. */
export const VIEW_SCRIPT = `(function(){var v="page";try{if(matchMedia("${WIDE_QUERY}").matches&&location.pathname!=="${PAGE_PATH}"&&location.hash.length<2){var s=null;try{s=localStorage.getItem("${VIEW_KEY}")}catch(e){}if(s!=="page")v="desktop"}}catch(e){}document.documentElement.setAttribute("data-view",v)})()`;

/**
 * Runs straight after the page's markup, so a phone that opens /bfr starts at
 * BFR instead of jumping there once React is ready.
 */
export const ARRIVAL_SCRIPT = `(function(){if(document.documentElement.dataset.view!=="page"||location.hash)return;var e=document.getElementById(location.pathname.slice(1));if(e)e.scrollIntoView()})()`;

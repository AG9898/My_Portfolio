// The two inline scripts that settle the view before React runs, and the values
// they share with viewState.ts. Apart from it because the root layout is a
// server component.

export const PAGE_PATH = "/page";
export const VIEW_KEY = "portfolio-view";
export const WIDE_QUERY = "(min-width: 768px)";
export const REMEMBERED_MS = 30 * 24 * 60 * 60 * 1000;

declare global {
  interface Window {
    /** A press on the entrance before React was ready for it. */
    earlyChoice?: string;
  }
}

/**
 * Runs in <head>. Without scripts nothing is set, and CSS shows the page.
 *
 * What is remembered is "desktop 1767100000000": the choice, and when it was
 * made. Before December 2026 there was no time. That was a choice too, so it
 * counts from now. viewState.ts writes it, and uses the tab's name if storage is
 * blocked.
 */
export const VIEW_SCRIPT = `(function(){
var view="page",choice=null;
function read(text){var m=/^(desktop|page)(?: (\\d+))?$/.exec(text||"");if(m&&(!m[2]||Math.abs(Date.now()-m[2])<${REMEMBERED_MS}))choice=m;return choice}
try{
if(matchMedia("${WIDE_QUERY}").matches&&location.pathname!=="${PAGE_PATH}"&&location.hash.length<2){
view="desktop";
if(!read(String(window.name).split("${VIEW_KEY} ")[1])){
try{if(read(localStorage.getItem("${VIEW_KEY}"))&&!choice[2])localStorage.setItem("${VIEW_KEY}",choice[1]+" "+Date.now())}catch(e){}}
if(choice)view=choice[1];
else if(location.pathname==="/"&&!window.guideHandoff){
view="entrance";
addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-choice]");if(b)window.earlyChoice=b.getAttribute("data-choice")})}
}}catch(e){}
document.documentElement.setAttribute("data-view",view)})()`;

/**
 * Runs straight after the page's markup, so a phone that opens /bfr starts at
 * BFR instead of jumping there once React is ready.
 */
export const ARRIVAL_SCRIPT = `(function(){if(document.documentElement.dataset.view!=="page"||location.hash)return;var e=document.getElementById(location.pathname.slice(1));if(e)e.scrollIntoView()})()`;

export const PALETTE = {
  light: { bg: "#fbf5e9" },
  dark: { bg: "#11100e", text: "#f3f0ea" },
  accent: "#ffb627",
  onAccent: "#1c1405",
} as const;

declare global {
  interface Window {
    cmiSetTheme?: (dark: boolean) => void;
  }
}

export const THEME_SCRIPT = `(function(){
function apply(d){
document.documentElement.classList.toggle("dark",d);
document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content",d?"${PALETTE.dark.bg}":"${PALETTE.light.bg}")});
}
window.cmiSetTheme=function(d){apply(d);try{localStorage.setItem("theme",d?"dark":"light")}catch(e){}};
var t;try{t=localStorage.getItem("theme")}catch(e){}
var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;
apply(d);document.addEventListener("DOMContentLoaded",function(){apply(document.documentElement.classList.contains("dark"))});
})()`;

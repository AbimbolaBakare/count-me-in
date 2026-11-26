export const PALETTE = {
  light: { paper: "#f4f1e8", rule: "#ccd6e6", ink: "#17172b", pen: "#1f3a8a", margin: "#d9534f", red: "#b8352a" },
  dark: { paper: "#121829" },
} as const;

declare global {
  interface Window {
    cmiSetTheme?: (dark: boolean) => void;
  }
}

export const THEME_SCRIPT = `(function(){
function apply(d){
document.documentElement.classList.toggle("dark",d);
document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content",d?"${PALETTE.dark.paper}":"${PALETTE.light.paper}")});
}
window.cmiSetTheme=function(d){apply(d);try{localStorage.setItem("theme",d?"dark":"light")}catch(e){}};
var t;try{t=localStorage.getItem("theme")}catch(e){}
var d=t==="dark";
apply(d);document.addEventListener("DOMContentLoaded",function(){apply(document.documentElement.classList.contains("dark"))});
})()`;

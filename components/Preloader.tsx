import Part from "./mobile/Part";
import { motionConfig } from "@/lib/motion-config";

// A2 Split preloader + E4 split page transition (desktop). Server-rendered so it paints before JS.
// First visit in a tab: the AO mark fills gold with real load progress (images + fonts, 650ms min, 7s cap),
// then a gold line cuts it on the diagonal and the two halves slide apart. Fires "cg:open" as it starts opening, "cg:ready" when gone.
// After an internal link click (E4) the halves close; the next page starts closed and opens.
// P1 curtain style (preloaderStyle "curtain", html.mxp-curtain): a beige curtain with the mark filling + %, lifts
// with a curved edge; on page change it drops with the next page's name and lifts on arrival.
// P2 portal style (preloaderStyle "portal", html.mxp-portal): charcoal cover, the mark fills gold with %, then the O
// opens into a hole that grows over the screen and shows the page; on page change the hole closes, the next page opens it.
// P3 line style (preloaderStyle "line", html.mxp-line; Yousef's pick from the 4 HTML options): beige, the AO mark is
// drawn by a gold line with real progress then fills, a horizontal gold line runs across, the screen splits top/bottom.
// On page change the two halves close onto the line; the next page opens from it.
const LINE = motionConfig.preloaderStyle === "line";
const ONCE = motionConfig.preloaderOnce;
const SNAP = motionConfig.preloaderSnappy;
const boot = `(function(){try{
var LINE=${LINE ? 1 : 0},ONCE=${ONCE ? 1 : 0},SNAP=${SNAP ? 1 : 0};
var d=document.documentElement,s=sessionStorage;
if(matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('mx-ps-off');return;}
var via=s.getItem('cg-pt')==='1';s.removeItem('cg-pt');
if(via){d.classList.add('mx-ps-via');var nm=s.getItem('cg-ptn')||'';s.removeItem('cg-ptn');d.style.setProperty('--mx-ptn',JSON.stringify(nm));}else if(ONCE&&s.getItem('cg-seen')==='1'){d.classList.add('mx-ps-off');return;}
s.setItem('cg-seen','1');d.classList.add('mx-ps-on');
var t0=Date.now(),done=false,el=function(){return document.querySelector('.mx-ps')};
var real=0,timed=LINE&&!via;function put(p){var e=el();if(e)e.style.setProperty('--p',p.toFixed(3));}
function set(p){real=p;if(!timed)put(p);}
if(timed)(function loop(){var k=Math.min(1,(Date.now()-t0)/2200),e=1-Math.pow(1-k,3);put(Math.min(real,e));if(k<1||real<1)requestAnimationFrame(loop);})();
function open(){if(done)return;done=true;set(1);var w=Math.max(timed?2300-(Date.now()-t0):0,(via?250:650)-(Date.now()-t0));setTimeout(function(){d.classList.add('mx-ps-open');setTimeout(function(){window.dispatchEvent(new Event('cg:open'))},SNAP?320:0);setTimeout(function(){d.classList.add('mx-ps-off');d.classList.remove('mx-ps-on','mx-ps-open','mx-ps-via');window.dispatchEvent(new Event('cg:ready'));},LINE?(SNAP?(via?950:1250):(via?1000:1750)):(via?850:1250));},w);}
function tick(){if(done)return;var im=[].slice.call(document.images),n=im.length+1,k=(document.fonts&&document.fonts.status==='loaded')?1:0;im.forEach(function(i){if(i.complete)k++;});set(Math.min(.95,k/n));if(document.readyState==='complete'&&k>=n)open();else setTimeout(tick,80);}
window.addEventListener('load',function(){setTimeout(open,120)});setTimeout(open,7000);
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',tick):tick();
}catch(e){document.documentElement.classList.add('mx-ps-off')}})();`;

export default function Preloader() {
  return (
    <>
      {/* the boot script below writes --p onto this node before React hydrates */}
      <div className="mx-ps" aria-hidden="true" suppressHydrationWarning>
        <div className="mx-ps__half mx-ps__half--a" />
        <div className="mx-ps__half mx-ps__half--b" />
        <div className="mx-ps__curtain" />
        <div className="mx-ps__name" />
        <div className="mx-ps__pct" />
        {LINE && (
          <>
            <div className="mx-ps__h mx-ps__h--t" />
            <div className="mx-ps__h mx-ps__h--b" />
            <div className="mx-ps__line" />
            <svg className="mx-ps__draw" viewBox="0 0 83 43" aria-hidden="true">
              <defs>
                <linearGradient id="mx-ps-ga" gradientUnits="userSpaceOnUse" x1="12.12" y1="20.5" x2="28.89" y2="34.57">
                  <stop offset="0" stopColor="#B09B78" /><stop offset=".4" stopColor="#B09B78" stopOpacity=".8" /><stop offset="1" stopColor="#B09B78" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path transform="translate(2.52 1.78)" pathLength={1} fill="url(#mx-ps-ga)" d="M23.17 12.21L20.31 18.04L19.42 19.65L11.92 32.97L7.93 40.08L0 40.08L9.51 23.6L23.17 0M23.13 15.56L22.57 16.61L15.65 28.7L9.12 40.13L13.71 40.13L15.98 35.95C16.02 35.89 16.04 35.83 16.08 35.78L20.44 27.92L23.13 22.93L23.13 15.56ZM23.13 29.99L21.62 32.74L18.97 37.5C18.97 37.52 18.95 37.55 18.93 37.59L17.55 40.13L14.75 40.13L18.71 33.2L22.92 25.86L23.13 25.48L23.13 29.99ZM23.13 34.78L22.49 35.93L21.02 38.57C21.02 38.57 21.02 38.59 21 38.62L20.16 40.08L18.63 40.08L20.89 36.2L23.13 32.26L23.13 34.78ZM23.26 38.26L22.62 39.41C22.62 39.41 22.62 39.41 22.62 39.43L22.23 40.13L21.47 40.13L22.55 38.22L23.26 37L23.26 38.26Z" />
              <path transform="translate(25.68 1.76)" pathLength={1} fill="#B09B78" d="M52.78 20.09C52.78 20.41 52.78 20.72 52.75 21.02C52.75 21.14 52.75 21.27 52.75 21.4C52.73 21.61 52.71 21.82 52.67 22.05C52.67 22.15 52.67 22.25 52.65 22.34C52.65 22.51 52.62 22.68 52.6 22.86C52.56 23.09 52.52 23.3 52.49 23.53C52.45 23.77 52.39 24.04 52.34 24.29C52.28 24.6 52.22 24.88 52.13 25.17C52 25.72 51.85 26.26 51.67 26.77C51.57 27.04 51.48 27.29 51.37 27.56C51.27 27.81 51.18 28.06 51.05 28.3C50.96 28.57 50.83 28.82 50.71 29.07C50.23 30.04 49.67 30.98 49.05 31.86C48.89 32.07 48.73 32.29 48.57 32.51C48.4 32.72 48.23 32.93 48.07 33.14C47.93 33.29 47.8 33.44 47.67 33.6C47.54 33.75 47.41 33.9 47.26 34.04C46.7 34.63 46.11 35.18 45.49 35.7C45.19 35.95 44.88 36.2 44.54 36.44C43.89 36.92 43.22 37.34 42.51 37.74C42.01 38.02 41.51 38.27 41 38.49C40.79 38.59 40.59 38.68 40.36 38.78C40.34 38.78 40.31 38.78 40.29 38.8C40.1 38.87 39.91 38.95 39.73 39.01C39.52 39.08 39.34 39.16 39.13 39.22C39.08 39.24 39.04 39.25 38.98 39.25C38.68 39.37 38.4 39.45 38.11 39.52C38.07 39.52 38.05 39.52 38.03 39.52C38.01 39.54 37.99 39.54 37.97 39.54C37.58 39.64 37.19 39.73 36.78 39.81C36.54 39.85 36.3 39.9 36.05 39.94C35.31 40.04 34.56 40.11 33.82 40.13C33.78 40.13 33.72 40.13 33.67 40.13C33.22 40.15 32.75 40.13 32.3 40.13C32.16 40.13 32.02 40.11 31.89 40.1C31.67 40.1 31.43 40.08 31.2 40.04C30.96 40.04 30.72 40 30.48 39.96C30.38 39.94 30.31 39.94 30.22 39.92C29.34 39.77 28.48 39.58 27.64 39.33C28.48 39.58 29.32 39.77 30.2 39.92C30.03 39.9 29.86 39.88 29.69 39.85C29.67 39.85 29.64 39.85 29.6 39.85C26.58 39.29 23.65 38.09 21.02 36.25C19.29 35.07 17.72 33.73 16.26 32.22L16.25 32.22C14.81 30.73 13.43 29.22 12.1 27.63C11.99 27.5 11.86 27.35 11.73 27.2L4.89 18.21L0 12.23L0 0L5.71 7.47L13.69 17.87L13.76 17.96L17.33 22.61C18.26 23.91 19.19 25.13 20.31 26.24L22.48 28.42C24.02 29.83 25.74 30.98 27.64 31.86C27.79 31.92 27.94 31.99 28.11 32.05C28.16 32.05 28.22 32.11 28.29 32.13C28.41 32.16 28.52 32.22 28.63 32.24C29.49 32.58 30.4 32.81 31.33 32.93C31.61 32.99 31.89 33 32.17 33.02C32.3 33.02 32.44 33.04 32.58 33.04C32.73 33.04 32.86 33.04 33.01 33.04L33.11 33.04C40.01 33 45.58 27.25 45.58 20.16C45.58 13.07 39.95 7.26 33.01 7.26C26.08 7.26 21.06 12.38 20.48 18.96L15.24 12.21C15.42 11.72 15.65 11.26 15.89 10.78C19.16 4.4 25.68 0.06 33.22 0.06L33.98 0.06C34.28 0.08 34.56 0.1 34.86 0.13C34.97 0.13 35.08 0.13 35.2 0.15C35.44 0.17 35.68 0.21 35.92 0.25C36.17 0.29 36.43 0.32 36.67 0.36C36.95 0.42 37.23 0.48 37.51 0.54C37.77 0.59 38.01 0.67 38.25 0.73C38.85 0.89 39.44 1.08 40.01 1.3C40.25 1.4 40.47 1.47 40.7 1.59C40.7 1.59 40.72 1.59 40.74 1.59C40.98 1.7 41.2 1.8 41.44 1.91C41.44 1.91 41.46 1.91 41.48 1.91C41.78 2.06 42.06 2.22 42.36 2.37C42.4 2.39 42.43 2.41 42.45 2.45C42.68 2.56 42.9 2.68 43.1 2.81C43.22 2.87 43.33 2.94 43.44 3.02C43.63 3.12 43.79 3.23 43.94 3.34C44.06 3.42 44.15 3.48 44.24 3.54C44.48 3.71 44.73 3.9 44.97 4.09C44.99 4.09 45.01 4.09 45.01 4.11C45.27 4.32 45.53 4.53 45.77 4.74C46.03 4.97 46.29 5.2 46.54 5.43C46.54 5.43 46.54 5.43 46.55 5.45C46.78 5.66 46.96 5.85 47.17 6.06C47.23 6.12 47.26 6.15 47.3 6.21C47.34 6.24 47.37 6.27 47.39 6.31C47.42 6.34 47.61 6.56 47.95 6.94C49 8.16 49.89 9.5 50.62 10.95C50.67 11.07 50.73 11.18 50.79 11.29C50.86 11.47 50.94 11.62 51.01 11.79C51.09 11.94 51.14 12.1 51.22 12.25C51.35 12.58 51.48 12.9 51.59 13.22C51.67 13.42 51.72 13.61 51.78 13.82C51.85 14.01 51.91 14.22 51.96 14.41C52 14.51 52.02 14.58 52.04 14.68C52.11 14.91 52.17 15.14 52.22 15.37C52.28 15.59 52.34 15.82 52.37 16.07C52.45 16.38 52.5 16.7 52.54 17.01C52.54 17.03 52.54 17.05 52.54 17.07C52.6 17.39 52.64 17.72 52.67 18.06C52.71 18.38 52.73 18.71 52.75 19.05L52.75 19.07C52.77 19.42 52.78 19.74 52.78 20.09Z" />
            </svg>
          </>
        )}
        <div className="mx-ps__mark">
          <Part name="logo" w="calc(220px)" className="mx-ps__logo mx-ps__logo--base" />
          <Part name="logo" w="calc(220px)" className="mx-ps__logo mx-ps__logo--fill" />
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: boot }} />
    </>
  );
}

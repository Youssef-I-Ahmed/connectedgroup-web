import Part from "./mobile/Part";

// A2 Split preloader + E4 split page transition (desktop). Server-rendered so it paints before JS.
// First visit in a tab: the AO mark fills gold with real load progress (images + fonts, 650ms min, 7s cap),
// then a gold line cuts it on the diagonal and the two halves slide apart. Fires "cg:ready".
// After an internal link click (E4) the halves close; the next page starts closed and opens.
// P1 curtain style (preloaderStyle "curtain", html.mxp-curtain): a beige curtain with the mark filling + %, lifts
// with a curved edge; on page change it drops with the next page's name and lifts on arrival.
// P2 portal style (preloaderStyle "portal", html.mxp-portal): charcoal cover, the mark fills gold with %, then the O
// opens into a hole that grows over the screen and shows the page; on page change the hole closes, the next page opens it.
const boot = `(function(){try{
var d=document.documentElement,s=sessionStorage;
if(!matchMedia('(min-width:768px)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('mx-ps-off');return;}
var via=s.getItem('cg-pt')==='1';s.removeItem('cg-pt');
if(via){d.classList.add('mx-ps-via');var nm=s.getItem('cg-ptn')||'';s.removeItem('cg-ptn');d.style.setProperty('--mx-ptn',JSON.stringify(nm));}else if(s.getItem('cg-seen')==='1'){d.classList.add('mx-ps-off');return;}
s.setItem('cg-seen','1');d.classList.add('mx-ps-on');
var t0=Date.now(),done=false,el=function(){return document.querySelector('.mx-ps')};
function set(p){var e=el();if(e)e.style.setProperty('--p',p.toFixed(3));}
function open(){if(done)return;done=true;set(1);var w=Math.max(0,(via?250:650)-(Date.now()-t0));setTimeout(function(){d.classList.add('mx-ps-open');setTimeout(function(){d.classList.add('mx-ps-off');d.classList.remove('mx-ps-on','mx-ps-open','mx-ps-via');window.dispatchEvent(new Event('cg:ready'));},via?850:1250);},w);}
function tick(){if(done)return;var im=[].slice.call(document.images),n=im.length+1,k=(document.fonts&&document.fonts.status==='loaded')?1:0;im.forEach(function(i){if(i.complete)k++;});set(Math.min(.95,k/n));if(document.readyState==='complete'&&k>=n)open();else setTimeout(tick,80);}
window.addEventListener('load',function(){setTimeout(open,120)});setTimeout(open,7000);
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',tick):tick();
}catch(e){document.documentElement.classList.add('mx-ps-off')}})();`;

export default function Preloader() {
  return (
    <>
      <div className="mx-ps" aria-hidden="true">
        <div className="mx-ps__half mx-ps__half--a" />
        <div className="mx-ps__half mx-ps__half--b" />
        <div className="mx-ps__curtain" />
        <div className="mx-ps__name" />
        <div className="mx-ps__pct" />
        <div className="mx-ps__mark">
          <Part name="logo" w="calc(220px)" className="mx-ps__logo mx-ps__logo--base" />
          <Part name="logo" w="calc(220px)" className="mx-ps__logo mx-ps__logo--fill" />
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: boot }} />
    </>
  );
}

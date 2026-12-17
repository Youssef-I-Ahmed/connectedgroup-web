// Which frame sequence the phone hero scroll video (lib/fx/m-hero.js) plays and where its landmarks
// sit. Both takes are 181 frames at 12fps over 15s.
// F2 heroPortrait: tall phone screens play the 9:16 take (public/hero-seq/p, 1080x1920, Higgsfield
// Seedance 2.5, 17 Dec); everything else the 16:9 one. The desktop view (also upright tablets) keeps
// the 16:9 take: its hero box is wider than tall there, so the 16:9 frame is the one that fits.
import { motionConfig } from "../motion-config";
import { HERO_FRAME_COUNT, HERO_LOGO_BOX } from "./hero-video.js";

export { HERO_FRAME_COUNT };
// Screens taller than 4:5 get the vertical take. Keep in step with app/mobile-fx.css.
export const PORTRAIT_MQ = "(max-aspect-ratio: 4/5)";
const PORTRAIT_LOGO_BOX = [0.165, 0.395, 0.785, 0.605];

export const isPortraitHero = () =>
  !!motionConfig.heroPortrait && typeof window !== "undefined" && window.matchMedia(PORTRAIT_MQ).matches;

export function heroSequence() {
  if (isPortraitHero()) {
    return {
      portrait: true,
      dir: "p",
      width: 1080,
      height: 1920,
      logoBox: PORTRAIT_LOGO_BOX,
      darkEnd: 24, // the sky behind the heading is light from ~2s
    };
  }
  return {
    portrait: false,
    dir: motionConfig.heroFrames === "restored" ? "r" : "d", // r = Yousef's restored frames at 1920x1080 (15 Dec), d = the old 1600x900 set
    width: 1600, // layout units; both 16:9 sets share them
    height: 900,
    logoBox: HERO_LOGO_BOX,
    darkEnd: 52,
  };
}

export const frameSrc = (seq, i) => `/hero-seq/${seq.dir}/${String(i + 1).padStart(3, "0")}.webp`;

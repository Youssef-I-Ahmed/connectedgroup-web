// L7 iPhones get lighter pictures (switch: iphoneLight). Every browser on an iPhone runs on Safari's engine, so all of them count.
import { motionConfig } from "../motion-config";

export const iphoneLight = () => motionConfig.iphoneLight && /iP(hone|od)/.test(navigator.userAgent);

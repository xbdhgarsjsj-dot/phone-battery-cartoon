import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
let done = false;
export const useFont = () => { const [ok, set] = useState(done), [h] = useState(() => (done ? null : delayRender("font")));
  useEffect(() => { if (done) return; const f = new FontFace("Poppins", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" }); f.load().then((l) => { document.fonts.add(l); done = true; set(true); if (h !== null) continueRender(h); }); }, [h]); return ok; };

// Builds the app icons from the same drawing of Moti the app uses.
const fs = require("fs");
const path = require("path");
const ART = require("./art.js");

function icon(rounded) {
  const p = "ic";
  let sparkles = "";
  const spots = [[96, 300, 9], [150, 330, 6], [404, 296, 10], [446, 336, 6], [356, 352, 5], [70, 352, 5], [250, 318, 4], [300, 300, 6]];
  for (const [x, y, s] of spots) sparkles += ART.star4(x, y, s, "#ffffff");
  // Moti's head and shoulders, centred and large enough to read on a home screen
  const k = 2.55, cx = 256, headY = 236;
  const girl = `<g transform="translate(${cx - 100 * k} ${headY - 76 * k}) scale(${k})">${ART.girl({ p, mood: "calm", pearls: 10 })}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs>${ART.defs(p)}
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa6ea"/><stop offset="1" stop-color="#cfe8f8"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a66b0"/><stop offset=".6" stop-color="#3b8bcc"/><stop offset="1" stop-color="#3fbec9"/></linearGradient>
<radialGradient id="sun"><stop offset="0" stop-color="#fff3bd"/><stop offset=".5" stop-color="#fff3bd" stop-opacity=".5"/><stop offset="1" stop-color="#fff3bd" stop-opacity="0"/></radialGradient>
${rounded ? '<clipPath id="clip"><rect width="512" height="512" rx="112"/></clipPath>' : ""}
</defs>
<g${rounded ? ' clip-path="url(#clip)"' : ""}>
<rect width="512" height="280" fill="url(#sky)"/>
<circle cx="404" cy="92" r="84" fill="url(#sun)"/><circle cx="404" cy="92" r="34" fill="#fff3bd"/>
<rect y="278" width="512" height="234" fill="url(#sea)"/><rect y="276" width="512" height="4" fill="#fff" opacity=".5"/>
${sparkles}
${girl}
</g>
</svg>`;
}
const out = path.join(__dirname);
fs.writeFileSync(path.join(out, "icon.svg"), icon(false));
fs.writeFileSync(path.join(out, "icon-rounded.svg"), icon(true));
console.log("icons drawn");

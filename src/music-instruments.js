// Interactive artwork in the same coordinates as the playable surface.
export const nanpa = `<svg class="mw-lute" viewBox="0 0 1000 400" aria-hidden="true" preserveAspectRatio="none">
 <defs>
  <linearGradient id="mw-rose" x2="0" y2="1"><stop stop-color="#381915"/><stop offset=".36" stop-color="#9e5636"/><stop offset=".6" stop-color="#622a1b"/><stop offset="1" stop-color="#260f0c"/></linearGradient>
  <radialGradient id="mw-fir" cx=".65" cy=".35" r=".66"><stop stop-color="#f4d595"/><stop offset=".7" stop-color="#de994f"/><stop offset="1" stop-color="#af6126"/></radialGradient>
  <pattern id="mw-grain" width="670" height="26" patternUnits="userSpaceOnUse"><path d="M0 2Q246 1 400 3T670 2M0 9Q149 7 230 9T670 10M0 14Q180 19 229 14T670 14M0 23Q140 21 230 23T670 23" fill="none" stroke="#653017" stroke-opacity=".22"/></pattern>
  <path id="mw-shellbody" d="M135 108 Q436 107 594 51 C802 -18 980 20 980 200 S802 418 594 349 Q436 293 135 292 Z"/>
  <g id="mw-hole"><path d="M704 83q54 -40 112 -14q-50 -9 -112 14" fill="#31150d"/><circle cx="714" cy="77" r="6" fill="#361e12"/><circle cx="814" cy="68" r="5" fill="#361e12"/></g>
 </defs>
 <use href="#mw-shellbody" fill="url(#mw-fir)" stroke="#3a1810" stroke-width="21"/>
 <use href="#mw-shellbody" fill="url(#mw-grain)" stroke="#f2c77f" stroke-width="3"/>
 <use href="#mw-hole"/><use href="#mw-hole" transform="translate(0,400) scale(1,-1)"/>
 <path fill="url(#mw-rose)" stroke="#331409" stroke-width="5" d="M127 106 H350 L452 96 V304 L350 294 H127 Q87 215 27 196 Q-4 178 34 141 L97 75 Q113 60 127 106"/>
 <path d="M25 169Q101 170 136 275M86 95L121 137" fill="none" stroke="#e6b066" stroke-width="6"/>
 ${[36,64,92,120].map((x,i)=>`<g transform="translate(${x} ${177-i*10}) rotate(${i%2?160:-20})"><path d="M-5 0H5V-43L10 -54V-86H-10V-54L-5 -43Z" fill="url(#mw-rose)" stroke="#2a130f" stroke-width="3"/><path d="M-10 -76H10M-10 -59H10" stroke="#efc580" stroke-width="4"/></g>`).join('')}
 <rect x="146" y="105" width="10" height="190" rx="3" fill="#fae8ba"/>
 ${Array.from({length:13},(_,i)=>`<rect x="${150+(i+1)*39}" y="${108-i}" width="${i<4?12:7}" height="${184+2*i}" rx="3" fill="${i<4?'#f0cc8c':'#7a391e'}" stroke="#48230d" stroke-width="2"/>`).join('')}
 <rect x="904" y="81" width="32" height="238" rx="9" fill="url(#mw-rose)" stroke="#2f180b" stroke-width="3"/>
 <path d="M909 100V300" stroke="#ffd992" stroke-width="5"/>
</svg>`;
export const plates=[60,62,64,67,69,72,74,76,79,81];
export const rack=`<section class="mw-instrument" data-page="gong" hidden>
<p class="mw-lede">按数字键或轻点锣面，听十面铜锣从低到高接续回响。</p>
<div class="mw-rack">${plates.map((_,i)=>`<button type="button" class="mw-pad mw-gong" data-plate="${i}" data-action="plate" style="grid-area:${4-Math.floor(i/3)} / ${i===9?2:i%3+1}" aria-label="云锣第${i+1}面"><i></i><i></i><b>${(i+1)%10}</b></button>`).join('')}</div>
<div class="mw-actions"><button type="button" data-action="choke">止音 <kbd>X</kbd></button><span class="mw-helper">下排起奏 · 1 至 9、0</span></div></section>`;

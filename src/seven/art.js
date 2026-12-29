import {objectArt} from './objects.js';
import {lantern} from './catalog.js';
export const art=(id,code=0)=>objectArt(id,id==='lantern'?lantern(code):undefined);
export const digits=n=>String(n).padStart(2,'0');
export const multiple=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const picture=(w,h,inner)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${inner}</svg>`;
export const apu=picture(112,112,`
 <path fill="#edbc68" d="M54 3Q108 2 108 55T57 109Q4 109 4 56T54 3"/>
 <path fill="#f7d58b" d="M6 49H104V56H6M5 64H106V72H5"/>
 <g stroke="#372c27" stroke-width="3.3">
 <path d="M17 94Q25 77 42 75H73Q89 79 96 94Q87 109 56 109Q25 109 17 94" fill="#1e5950"/>
 <path d="M44 70L42 83L58 99L71 81L67 66Z" fill="#ffcc8e"/>
 <path d="M32 76Q50 90 74 76L81 84L61 99L32 85Z" fill="#b83221"/>
 <path d="M54 87L43 106L54 109L61 92L72 106L80 103L71 84Z" fill="#ee5231"/>
 <path d="M24 54Q13 47 15 60Q16 68 26 66C29 76 41 83 56 82Q80 82 85 65Q98 65 96 56Q95 49 86 52Q89 18 58 18Q20 17 24 54Z" fill="#ffd69e"/>
 <path d="M24 56Q8 35 29 24L20 19Q38 8 49 16L43 9Q58 6 67 15L76 10L75 17Q99 20 87 55L79 47L74 33Q58 46 46 43L53 34Q39 44 31 43L29 56Z" fill="#3a3530"/>
 <path d="M26 28Q34 21 43 22M56 17L67 23" stroke="#8d6743"/>
 <path d="M34 50Q41 46 46 49M65 48L75 49" stroke-width="2.5"/>
 <path d="M46 65Q55 69 65 64Q58 77 46 65Z" fill="#d35237" stroke-width="2.6"/>
 <path d="M39 56V59M71 55V58" stroke-width="5"/>
 <path d="M15 87Q9 83 12 75L13 69Q14 65 18 68L22 74L18 61Q19 56 23 59L27 68L28 59Q31 55 34 59L33 70Q41 71 36 80L30 89Z" fill="#ffdda5"/>
 <path d="M17 79Q25 74 29 80M29 69L34 70" stroke-width="2"/>
 <path d="M10 85L30 82L35 102Q16 101 10 85" fill="#3e8067"/>
 </g><path stroke="#f29370" stroke-width="5" d="M35 64H40M71 64H78"/>
`);
export const pin=picture(24,24,'<path d="M20 10C20 15 12 22 12 22S4 15 4 10A8 8 0 0120 10Z" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="10" r="3" fill="currentColor"/>');
export const ticket=picture(28,24,'<path d="M2 4H26V9A3 3 0 0026 15V20H2V15A3 3 0 002 9Z M18 5V7M18 11V13M18 17V19M7 9H13M7 14H11" fill="none" stroke="currentColor" stroke-width="1.8"/>');
export const soundIcon=off=>picture(24,24,'<path d="M3 9H7L12 5V19L7 15H3Z" fill="currentColor"/><path stroke="currentColor" stroke-width="2" d="'+(off?'M16 9L22 15M16 15L22 9':'M16 9Q19 12 16 15M19 5Q25 12 19 19')+'"/>');
export const back=picture(24,24,'<path d="M19 12H5M12 5L5 12L12 19" stroke="currentColor" stroke-width="2"/>');
export const mountain=picture(470,93,`
 <path fill="#f4e6c5" d="M0 92V23L44 57L72 39L151 76L201 55L242 73L300 48L317 53L355 18L388 39L432 3L470 32V93Z"/>
 <path stroke="#d7b773" d="M0 63H46Q66 63 66 55T53 48M22 36H92Q113 36 113 45T98 52M299 27H375Q398 27 398 19Q398 13 386 13M377 45H444M310 38H337"/>
 <path fill="#adc4a1" d="M0 51Q19 38 72 74Q115 45 182 77L229 69L273 85L315 67L328 73L371 46L382 55L423 31L470 56V93H0Z"/>
 <path fill="#599381" d="M0 67L42 58L96 87L120 77L129 80L143 74L199 87L262 91L320 84L407 60L438 69L470 55V93H0Z"/>
 <g stroke="#246254" fill="#246254">
 ${multiple(4,j=>`<path d="M${372+j*2} ${46-j*10}l${14-j*2} -5l${14-j*2} 5h-5v8h-${18-j*4}v-8Z"/>`)}
 <path d="M375 48H397V76H375ZM386 1V15M20 73Q33 45 48 62Q61 53 73 83H20ZM0 78L46 75L105 91H296L377 68L414 72L449 66L470 73V93H0Z"/></g>
`);

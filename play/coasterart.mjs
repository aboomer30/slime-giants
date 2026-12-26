// صور قطع ملاهي السلايم: رسمة لكل قطعة، ونفسها باللوحة وعند الزباين وبآخر الجولة.
const box=(b,h=48)=>`<svg viewBox="0 0 64 ${h}" aria-hidden="true"><g stroke="#241038" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">${b}</g></svg>`;
const rail=(d,c)=>`<path d="${d}" fill="none" stroke-width="10"/><path d="${d}" fill="none" stroke="${c}" stroke-width="5.600"/>`,eyes=(x,y,r=3)=>[-1,1].map(s=>`<circle cx="${x+s*r*1.9}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x+s*r*1.9}" cy="${y}" r="${r*.35}" fill="#241038"/>`).join('');
export const TINT={'.':'#cbb8f5',a:'#ff5d73',b:'#ffb52e',c:'#ff7fbe',d:'#5fe08a',e:'#a678ff',f:'#4cc3ff',g:'#ff8a3c',h:'#ff4fa3',i:'#8fd14a',j:'#fff6fb'};
export const ART={
 a:box(`<path d="M18 44V31M46 44V31M32 44V14" stroke-width="3.500"/>${rail('M5 42C20 42 22 10 32 10S44 42 59 42',TINT.a)}`),
 b:box(rail('M4 42H32C62 42 54 7 32 7S2 42 32 42H60',TINT.b)),
 c:box(`${rail('M4 34C12 8 22 8 26 24S36 44 42 28 52 10 60 20',TINT.c)}<circle cx="32" cy="8" r="3" fill="#ffd23f"/><circle cx="14" cy="42" r="3" fill="#ffd23f"/>`),
 d:box(rail('M4 40Q10 12 18 34 25 12 32 34 39 12 46 34 54 12 60 40',TINT.d)),
 e:box(`<path d="M6 44V26a26 22 0 0 1 52 0v18z" fill="${TINT.e}"/><path d="M17 44V32a15 13 0 0 1 30 0v12z" fill="#2b1247"/><path d="m21 24 3 6 4-7M43 24l-3 6-4-7" fill="#fff"/>${eyes(32,12,4.500)}`),
 f:box(`${rail('M4 12C18 12 18 34 32 34S48 12 60 12',TINT.d)}<path d="M4 36q7-7 14 0t14 0 14 0 14 0v9H4z" fill="${TINT.f}"/><path d="M20 24q-6-6-3-12 6 5 3 12zM44 24q6-6 3-12-6 5-3 12z" fill="#8fe3ff"/>`),
 g:box(`${rail('M3 40Q14 40 20 26',TINT.g)}${rail('M61 40Q50 40 44 26',TINT.g)}<circle cx="32" cy="18" r="13" fill="none" stroke-width="9"/><circle cx="32" cy="18" r="13" fill="none" stroke="#ff5d3a" stroke-width="4.600"/><path d="m32 2 3 5h-6zM16 12l5 1-3 4zM48 12l-5 1 3 4z" fill="#ffd23f"/>`),
 h:box(`${rail('M3 41H61','#ffd23f')}<path d="M18 13h20q14 3 18 9-4 6-18 9H18z" fill="${TINT.h}"/><circle cx="40" cy="22" r="4.500" fill="#8fe3ff"/><path d="M22 13 13 6v8zM22 31l-9 7v-8z" fill="#a678ff"/><path d="m18 16-14 6 14 6z" fill="#ffb52e"/>`),
 i:box(`<path d="M10 46C6 20 18 6 32 6s26 14 22 40z" fill="${TINT.i}"/>${eyes(32,21,5)}<path d="M21 33q11 8 22 0" fill="none" stroke-width="3"/><path d="M4 46q-2-14 6-16M60 46q2-14-6-16" fill="none" stroke-width="3"/><circle cx="8" cy="28" r="5.500" fill="${TINT.i}"/><circle cx="56" cy="28" r="5.500" fill="${TINT.i}"/>`),
 j:box(`${['#ff5d73','#ffb52e','#ffe14d','#5fe08a','#58b8ff'].map((c,i)=>`<path d="M${7+i*4.500} 42a${25-i*4.500} ${32-i*4.500} 0 0 1 ${50-i*9} 0" fill="none" stroke="${c}" stroke-width="5"/>`).join('')}<path d="M3 45a7 7 0 0 1 4-12 8 8 0 0 1 14 3 6 6 0 0 1 2 9zM41 45a7 7 0 0 1 4-12 8 8 0 0 1 14 3 6 6 0 0 1 2 9z" fill="#fff"/>`)
};
export const NAME={a:'تلة عالية',b:'دورة',c:'لولب',d:'مطبات',e:'نفق السلايم',f:'ماي',g:'نطة بالنار',h:'صاروخ',i:'العملاق',j:'قوس قزح'};
const TR=[`<path d="M8 38V20q0-10 12-10h16q20 0 22 28z" fill="#ff7fbe"/>${eyes(44,22,4)}`,`<path d="M6 38V24q4-10 16-10l3-9 6 9h8q19 2 21 24z" fill="#5fe08a"/>${eyes(44,22,4)}<path d="m24 5 5 9M12 18l-8-7 2 13" fill="#ffd23f"/>`,`<path d="M10 38V12h26q22 6 24 26z" fill="#ff5d73"/><circle cx="38" cy="24" r="6" fill="#8fe3ff"/><path d="m10 14-8 6 6 3-6 5 8 6z" fill="#ffb52e"/>`];
export const TRAIN=TR.map(b=>box(`${b}<circle cx="18" cy="40" r="5" fill="#ffd23f"/><circle cx="46" cy="40" r="5" fill="#ffd23f"/>`));
// وجه الزبون: لون وعلامة.
export const GUEST=[['#ff7fbe','berry'],['#7fd8ff','ice'],['#b79bff','crown'],['#ffd23f','bee'],['#8fd14a','leaf'],['#ff9f45','flame'],['#5ef0bf','cactus'],['#c9d3e6','robot'],['#6f8dff','moon']];
export const guest=(i,mood=0)=>box(`<path d="M6 42C3 20 14 7 32 7s29 13 26 35q-26 8-52 0z" fill="${GUEST[i%GUEST.length][0]}"/>${eyes(32,24,6)}${mood>0?'<path d="M22 33q10 12 20 0z" fill="#5a1a4a"/>':'<path d="M25 36q7 4 14 0" fill="none" stroke-width="3"/>'}`);
// خريطة صغيرة من فوق: كل مكان نقطة بلون قطعته.
export const plan=(at,ring)=>`<svg viewBox="-1.450 -1.450 2.900 2.900" aria-hidden="true"><path d="M${Array.from({length:60},(_,i)=>at(i/60*Math.PI*2).map(v=>v.toFixed(3)).join(' ')).join('L')}Z" fill="#ffffff30" stroke="#fff6fb" stroke-width=".130"/>${[...ring].map((k,i)=>{const [x,y]=at((i+1.5)/13*Math.PI*2);return`<circle cx="${x.toFixed(3)}" cy="${y.toFixed(3)}" r="${k==='.'?.08:.2}" fill="${TINT[k]}" stroke="#241038" stroke-width=".060"/>`}).join('')}</svg>`;

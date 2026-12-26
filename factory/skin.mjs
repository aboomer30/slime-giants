// كسوة المحل بكل مستوى: نفس المحل بمادة ولون ثاني، عشان كل تطوير يبين من أول نظرة. ألوان بس، بدون رسم ولا قواعد.
// المفتاح لون المحل الأصلي، والقيمة لونه بعد التطوير. وD قبل اللون حق القبب بس.
const pairs=(a,b)=>Object.fromEntries(a.map((k,i)=>[k,b[i]]).filter(x=>x[1]));
const of=(keys,...rows)=>[null,null,...rows.map(r=>pairs(keys,r))];
const SKIN={
 // ٢ سماوي، ٣ نيون بنفسجي، ٤ أحمر وذهب، ٥ ليموزين ذهب.
 truck:of(['#ff8cc6','#ff5f9e','#fff3f9','#8fe04a','#7ee07f','#eef2fa','#c9d3e6','#8fe3ff','#dfe6f2'],
  ['#4fc3f7','#1f8fe0','#f0fbff','#ff8cc6','#ffd23f','#d8f1ff','#7cc4ea','#ffb35c'],
  ['#8a5bff','#5f35d8','#f3ecff','#5ef0bf','#ff8cc6','#5a45b8','#33246f','#ff8cc6'],
  ['#ff4f5f','#c9203c','#fff6dc','#ffd23f','#8fe3ff','#b3213f','#7a0f2a','#ff8a5c','#ffd23f'],
  ['#ffd23f','#f0a41c','#fffbe0','#ff5fae','#a97bff','#ffe58a','#e8a91a','#fff0a8','#8fe3ff']),
 // ٢ فراولة، ٣ شوكولاتة ونعناع، ٤ كيكة توت، ٥ كراميل ذهبي.
 sweet:of(['#d98b4a','#6b3a24','#ff8cc6','#ff4a6e','#e09a58','#c47a3a','#ffd9ec','#ff9fc8'],
  ['#ffb3cf','#8a2448','#ff3f6e','#ff4a6e','#ffc4da','#ff8fb4','#fff0f6','#ff7fa8'],
  ['#8a5434','#3f2014','#4fe0b4','#1fb583','#94603c','#5f3820','#5f3820','#4fe0b4'],
  ['#b49bff','#2f2070','#5b45e0','#7a4bff','#c9b6ff','#7a5cf0','#e6dcff','#ff8cc6'],
  ['#ffd45a','#7a3a10','#ff5fae','#ffa800','#ffe58a','#f0b92e','#fff6d0','#a97bff']),
 // ٢ زهر وردي، ٣ خريف، ٤ شجرة سحرية بنفسجية، ٥ شجرة ذهب.
 tree:of(['#4aa84d','#5fbf5a','#57b553','#7ed06f','#ff5f7e','#9a6238','#7a4a28','#e2965f','#c97b4a','#b87a46','#8f5a30','#4a2a18'],
  ['#ff7fb4','#ffa0cb','#ff90c0','#ffc4e0','#ffffff','#a0705c','#7f5444','#ffd0b8','#e8a68a','#ffd9c4','#e8a68a','#6a2f40'],
  ['#e0561f','#ff8a2f','#f2702a','#ffb84a','#ffe27a','#8a4a2a','#66331a','#ffc27a','#d98038','#d9833f','#a85a24','#4a2010'],
  ['#4f3ad8','#7a5cff','#6448ec','#a58bff','#5ef0ff','#54428f','#3a2c6c','#b8a8ff','#7f6ce0','#7a68d8','#4a3c9c','#1c1440'],
  ['#ffb81f','#ffd84a','#ffc832','#ffec9a','#ff5fae','#fff0d8','#e0c48c','#fff6d8','#ffc93d','#fff0c4','#f0b92e','#8a4a10']),
 // ٢ حجر رملي، ٣ رخام أبيض وأزرق، ٤ قلعة وردية بذهب، ٥ قلعة ذهب وكرستال.
 fort:of(['#b9b3d6','#a79fcb','#a097c4','#918ab8','#8a7fb8','#cfc9e8','#b5add4','#8f87b8','#857cb0','#ff5f7e','#8a5bff','#5ef0bf','#ff8cc6','#43345f'],
  ['#f3d3a0','#e9c084','#d6aa6c','#cb9c5c','#c4753a','#f8e2b8','#dcb67c','#d0a466','#c4905a','#ff6f4a','#1fa59c','#ffb000','#ff6f4a','#5a3420'],
  ['#f2f6ff','#dde8ff','#c5d4f5','#b4c6ef','#3f7bf0','#ffffff','#cbd8f8','#b9c9f0','#8fa8e6','#2f6fe8','#2f6fe8','#4fb0ff','#4fb0ff','#1f3570'],
  ['#ffe0f0','#ffcbe6','#f7aed2','#f29cc8','#ffc93d','#fff2f9','#f9bedb','#f09cc6','#e070aa','#a04bff','#ff4fa0','#a04bff','#ff4fa0','#6a1f5c'],
  ['#ffe68c','#ffd755','#f2b930','#e8a91a','#ff5fae','#fff3bd','#f5c64a','#eeb12a','#e09a10','#4fd4ff','#8a5bff','#8a5bff','#4fd4ff','#5a2478']),
 // ٢ أبيض وأزرق، ٣ زمرد، ٤ بنفسجي ملكي، ٥ ذهب وقبب ألماس.
 royal:of(['#fff8e6','#ffeec2','#fff3d6','#ffe9b8','#6e2442','#e0355f','#c92a52','D#ffc93d','D#ffdf80','D#ff9ec8','#fff6e0'],
  ['#f6fbff','#d9eaff','#eaf4ff','#cfe4ff','#1f3f80','#2f7fe8','#1f62c4','#3f9cf0','#7cc0ff','#7cc0ff','#eaf4ff'],
  ['#effff7','#c6f2dc','#dcfaea','#b4ecd0','#0f4a3a','#17a077','#0f8060','#1fb583','#5ee0b4','#ffb000','#dcfaea'],
  ['#f6e8ff','#dfc2ff','#ecd8ff','#d0a8ff','#35104f','#ff4fa0','#d92a80','#8a3ff0','#b57cff','#ff6fb5','#e6d0ff'],
  ['#ffe99a','#ffd75a','#fff0b8','#ffdc70','#6a2a08','#a02fe0','#7a1fb8','#7fe6ff','#c4f5ff','#ff8cc6','#ffe99a']),
 // ٢ مرجان برتقالي، ٣ فيروز، ٤ حورية بنفسجية، ٥ ذهب ولؤلؤ.
 shell:of(['#ffc2d6','#ff9ec0','#aeeaff','#7fd6f5','#ff7a6b','#2f6fa8','#ff9a8a','#ffd0c6','#8fdcf5','#5fbfe0'],
  ['#ffd9a8','#ff9a4f','#fff0d0','#ffdca0','#ff4f8f','#a8481f','#ff8a3c','#ffd9a8','#ffe0a8','#ffab5c'],
  ['#b4fff0','#2fcdbb','#e4fffa','#9ff0e2','#ffb000','#0f5f66','#1fb5a6','#a8fff0','#7ff0e0','#2fb8ac'],
  ['#e2c4ff','#9a5cf5','#ffdcf6','#f4b4ea','#5ef0ff','#4a1f80','#8a4bea','#e2c4ff','#d0a4ff','#9a5cf0'],
  ['#fff3b4','#ffc832','#fffae6','#ffe9a0','#ff5fae','#8a4a10','#f0b020','#fff6cc','#ffeaa0','#f0b92e']),
 // ٢ أخضر، ٣ وردي، ٤ فضي نيون، ٥ ذهب.
 ufo:of(['#8a7bff','#b3a8ff','#4a3fc0','#3b3270','#5a4fd0','#453a8a','#2f2766','#d6f7ff'],
  ['#3fcf70','#a4f5bc','#167a40','#14432e','#2f9a5a','#1f6a48','#123f2c','#eaffd6'],
  ['#ff62b0','#ffbade','#b81f6c','#541540','#e0408f','#8a2a68','#571642','#ffe6f6'],
  ['#dbe7f8','#ffffff','#7d96c0','#17325f','#9fb8dc','#2c4c84','#152c56','#8ff5ff'],
  ['#ffd23f','#fff3b0','#cf8408','#6a3a08','#f0b020','#ffe07a','#e0a010','#ffd6f0']),
 // ٢ وردي، ٣ ثلج، ٤ جواهر ملونة، ٥ ذهب وألماس.
 crystal:of(['#8fe3ff','#5cc3ef','#c59bff','#9f6cf0','#ff9ed8','#ee6fb8','#7fd0ff','#4aa4ee','#cdb9ff','#a583f5','#a98bff','#c3adff','#8d6cf0','#3a2470','#b79cff'],
  ['#ffc2e0','#f58fc0','#ff9ec8','#ee6fa8','#ffd6ec','#ffa6d2','#ff6fae','#d9427f','#ffb0d4','#f07fb4','#ff82b8','#ffb8da','#e0508f','#6a1838','#ff9ec8'],
  ['#c4f4ff','#74d2f5','#9fe6ff','#4fb8ec','#e0faff','#9fe0f8','#5fc4ff','#2f8fe0','#f0fdff','#b4e8fc','#6fc8f5','#b8ecff','#3f9ee0','#123f70','#a8e4fa'],
  ['#5ef0bf','#1fbf8a','#a05cff','#6a2fe0','#ff5fae','#d92a80','#ffb52e','#e08a00','#4aa8ff','#1f6fe0','#6a45e0','#8f6cff','#4526a8','#1a0f45','#7a55f0'],
  ['#fff6c8','#ffe07a','#ffe58a','#ffc02e','#ffffff','#d6f0ff','#ffd84a','#f0a81e','#f2fcff','#b8e8ff','#ffd45a','#fff3b4','#f0a81e','#7a4208','#ffe07a'])
};
// لون الستارة والسجادة من داخل، لكل محل. والكشك ياخذ لون مظلته.
export const CLOTH={truck:['#ff5f9e','#1f8fe0','#ff5fae','#c9203c','#8a4bff'],sweet:['#ff8cc6','#ff3f6e','#1fb583','#5b45e0','#ff5fae'],tree:['#5fbf5a','#ff7fb4','#e0561f','#4f3ad8','#1fa564'],fort:['#8a5bff','#1fa59c','#2f6fe8','#ff4fa0','#8a3fe8'],royal:['#e0355f','#2f7fe8','#17a077','#8a3ff0','#a02fe0'],shell:['#ff9ec0','#ff4f8f','#1fb5a6','#9a5cf5','#ff5fae'],ufo:['#8a7bff','#167a40','#e0408f','#1f8fe0','#8a4bff'],crystal:['#c59bff','#e0508f','#2f8fe0','#6a2fe0','#4fb8ec']};
let now=null,at=1;
export const K=f=>now?.[f]||f,Kd=f=>now?.['D'+f]||K(f),level=()=>at;
export function dressed(id,l,f){const a=now,b=at;now=SKIN[id]?.[l]||null;at=l;try{return f()}finally{now=a;at=b}}
// معدن الأطراف: أبيض، فضي، ذهب.
export const trim=l=>l>3?'#ffc93d':l>2?'#dfe8ff':'#fff7ec';

// شخصية اللاعب مجسمة: لون البشرة والشعر واللبس والقبعة والإكسسوار من خزانته.
const PI=Math.PI,TAU=PI*2;
export const PLAIN={skin:'#ffe0c7',hair:'#3b2a20',head:'cat',cloth:'#5ef0bf',hood:true,pat:'pocket',hat:'',acc:'',eyes:'round',pet:'#4fe6d2'};
// هلال ونجمة مجسمين، واجهتهم لقدام.
export const hilalGeo=T=>{const s=new T.Shape;s.absarc(0,0,1,.777,TAU-.777,false);s.absarc(.42,0,.76,TAU-1.175,1.175,true);return new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false,curveSegments:20}).translate(0,0,-.1)};
export const starGeo=T=>{const s=new T.Shape;for(let i=0;i<10;i++){const a=i/10*TAU+PI/2,r=i%2?.45:1;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return new T.ExtrudeGeometry(s,{depth:.36,bevelEnabled:false}).translate(0,0,-.18)};
export function makeKid(T,{mesh,lined,toon,flat,paint,steps,ball,small,pill,cone,tube},look,body){
 const k={...PLAIN,...look},shade=(c,a)=>'#'+new T.Color(c).offsetHSL(0,0,a).getHexString(),moving=[];
 const cloth=toon(k.cloth),deep=toon(shade(k.cloth,-.15)),skin=toon(k.skin),hair=toon(k.hair),dark=flat('#241038'),gold=toon('#ffd23f'),pink=toon('#ff9ecb'),white=toon('#fffaf2');
 const dome=new T.SphereGeometry(1,22,10,0,TAU,0,PI/2),hoop=(r,t)=>new T.TorusGeometry(r,t,8,26).rotateX(PI/2),group=(to,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);to.add(g);return g},two=f=>[-1,1].map(f);
 // نقشة اللبس.
 const PAT={stripes(c){c.fillStyle='#2b2533';for(let y=14;y<128;y+=34)c.fillRect(0,y,128,15)},rainbow(c){['#ff5d73','#ff9f45','#ffe14d','#5fe08a','#58b8ff','#a678ff'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,i*21.4,128,22)})},tiger(c){c.fillStyle='#7a3b12';for(let y=16;y<128;y+=30)for(const x of [0,64]){c.beginPath();c.moveTo(x,y);c.lineTo(x+44,y+7);c.lineTo(x,y+15);c.fill()}},hearts(c){c.fillStyle='#ff5f9e';for(let i=0;i<12;i++){const x=i*47%118+5,y=i*31%112+8;c.beginPath();c.arc(x-4,y,5,0,TAU);c.arc(x+4,y,5,0,TAU);c.fill();c.beginPath();c.moveTo(x-9,y+2);c.lineTo(x+9,y+2);c.lineTo(x,y+13);c.fill()}},stars(c){c.fillStyle='#ffd23f';for(let i=0;i<22;i++){const x=i*47%128,y=i*29%128;c.beginPath();for(let j=0;j<10;j++){const a=j/10*TAU,r=j%2?2.6:6;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()}},
  lava(c){c.strokeStyle='#ff6a1f';c.lineWidth=7;for(let x=6;x<128;x+=21){c.beginPath();for(let y=0;y<=128;y+=16)c.lineTo(x+(y/16%2?6:-3),y);c.stroke()}},gold(c){c.fillStyle=k.trim||'#fff6c4';for(let i=0;i<20;i++){const x=i*39%128,y=i*53%128;c.beginPath();c.moveTo(x,y-7);c.lineTo(x+5,y);c.lineTo(x,y+7);c.lineTo(x-5,y);c.fill()}},
  belt(c){c.fillStyle='#e8364a';c.fillRect(0,72,128,16)},sash(c){c.fillStyle='#2b2533';c.fillRect(0,68,128,18)},plate(c){c.fillStyle='#74839a';c.fillRect(0,62,128,6);c.fillRect(0,92,128,6)},fur(c){c.fillStyle=k.trim||'#fff0d8';for(let i=0;i<9;i++){c.beginPath();c.arc(32+(i%2?3:-3),i*16,11,0,TAU);c.fill()}},puff(c){for(let y=8;y<128;y+=26){c.fillStyle='#b8521a';c.fillRect(0,y,128,5);c.fillStyle='#ffb27a';c.fillRect(0,y+8,128,5)}},knit(c){c.fillStyle=k.trim||'#fff';for(const y of [26,74])for(let x=0;x<128;x+=8){c.beginPath();c.arc(x+4,y+(x/8%2?5:-3),3.4,0,TAU);c.fill()}c.strokeStyle=k.trim||'#fff';c.lineWidth=3;for(let i=0;i<4;i++)for(let j=0;j<3;j++){const a=j*PI/3,x=i*32+30,y=50;c.beginPath();c.moveTo(x-Math.cos(a)*9,y-Math.sin(a)*9);c.lineTo(x+Math.cos(a)*9,y+Math.sin(a)*9);c.stroke()}},jersey(c){c.fillStyle='#fff';c.fillRect(0,34,128,12);c.fillRect(0,84,128,8)},
  sweet(c){['#ffd23f','#5ef0bf','#8fe3ff','#fff','#ff9f45'].forEach((q,i)=>{c.fillStyle=q;for(let j=0;j<6;j++){c.beginPath();c.arc((i*53+j*29)%128,(i*31+j*43)%116+6,5.5,0,TAU);c.fill()}});c.fillStyle='#ffd76a';c.fillRect(27,0,10,128);c.fillRect(0,118,128,10)},
  // السديري: مفتوح من قدام ويوصل الخصر. وجه اللبس بنص الربع الأول من الصورة.
  vest(c){c.fillStyle=k.belly;c.fillRect(0,0,20,84);c.fillRect(44,0,84,84);c.fillStyle='#ffd76a';c.fillRect(18,0,4,84);c.fillRect(42,0,4,84);c.fillRect(0,82,20,5);c.fillRect(44,82,84,5);for(let i=0;i<9;i++){const x=56+i*8.5,y=16+i%2*34;c.beginPath();c.moveTo(x,y-8);c.lineTo(x+4,y);c.lineTo(x,y+8);c.lineTo(x-4,y);c.fill()}},
  moon(c){c.fillStyle=k.trim;const H=(x,y,r)=>{c.beginPath();c.arc(x,y,r,.777,TAU-.777);c.arc(x+r*.42,y,r*.76,TAU-1.175,1.175,true);c.fill()};for(let i=0;i<16;i++){const x=i*47%128,y=i*31%112+6;if(i%2)H(x,y,7);else{c.beginPath();for(let j=0;j<10;j++){const a=j/10*TAU,r=j%2?2.4:5.6;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()}}c.fillRect(27,0,10,128);c.fillRect(0,118,128,10)},
  // البشت: مفتوح من قدام لين تحت، وحوافه زري.
  bisht(c){c.fillStyle=k.belly;c.fillRect(0,0,22,128);c.fillRect(42,0,86,128);c.fillStyle=k.trim;c.fillRect(19,0,6,128);c.fillRect(39,0,6,128)},
  kwt(c){['#0a8f4d','#ffffff','#d8202f'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,30+i*24,128,25)});c.fillStyle='#0a8f4d';c.fillRect(0,0,128,31);c.fillStyle='#d8202f';c.fillRect(0,100,128,28);c.fillStyle='#17131c';c.beginPath();c.moveTo(14,30);c.lineTo(28,54);c.lineTo(28,78);c.lineTo(14,102);c.fill()}};
 const wear=PAT[k.pat]?new T.MeshToonMaterial({gradientMap:steps,map:paint(['wear',k.cloth,k.pat,k.trim].join(),128,128,c=>{c.fillStyle=k.cloth;c.fillRect(0,0,128,128);PAT[k.pat](c)})}):cloth;
 const legs=two(s=>{const g=group(body,s*.13,.27);lined(pill,k.long?skin:deep,g,0,-.1,0,.085,.085,.085,.02);lined(ball,dark,g,0,-.2,.04,.1,.07,.14,.01);return g});
 lined(pill,wear,body,0,.45,0,.235,.17,.2);if(!PAT[k.pat])mesh(ball,toon(k.belly||shade(k.cloth,.2)),body,0,.42,.13,.15,.17,.1);
 if(k.long){lined(new T.CylinderGeometry(.2,.36,.46,22),wear,body,0,.36,0,1,1,1,.03);mesh(hoop(.355,.03),toon(k.trim||'#ffd23f'),body,0,.15)}
 const arms=two(s=>{const g=group(body,s*.24,.58);lined(pill,cloth,g,s*.03,-.12,0,.07,.09,.07,.02);lined(ball,skin,g,s*.04,-.27,0,.075,.075,.075,.02);return g});
 const head=group(body,0,.98),sorts=['cat','bear','bunny'];
 const ears=(kind,m)=>{
  if(kind==='cat')two(s=>{const e=lined(cone,m,head,s*.25,.37,-.02,.14,.3,.1,.03);e.rotation.z=-s*.32;const i=mesh(cone,pink,head,s*.25,.36,.045,.075,.18,.05);i.rotation.z=-s*.32});
  if(kind==='bear')two(s=>{lined(ball,m,head,s*.29,.31,0,.15,.15,.1,.025);mesh(ball,pink,head,s*.29,.31,.06,.08,.08,.06)});
  if(kind==='bunny')two(s=>{const g=group(head,s*.16,.33);g.rotation.z=-s*.16;lined(ball,m,g,0,.24,0,.095,.3,.07,.025);mesh(ball,pink,g,0,.24,.04,.05,.2,.05)});
  if(kind==='frog')two(s=>{lined(ball,m,head,s*.22,.34,.06,.15,.15,.14,.025);mesh(ball,white,head,s*.22,.36,.14,.1,.1,.09);mesh(small,dark,head,s*.22,.36,.215,.05,.06,.03)});
  if(kind==='horn'){ears('cat',m);const h=lined(cone,gold,head,0,.52,.08,.08,.36,.08,.02);h.rotation.x=.2;['#ff8fd0','#a78bff','#7fe3ff'].forEach((q,i)=>mesh(ball,toon(q),head,0,.26-i*.2,-.34+Math.abs(i-1)*.03,.13,.15,.13))}
  if(kind==='tuft')for(const s of [-1,0,1]){const e=lined(cone,m,head,s*.09,.44-Math.abs(s)*.03,0,.06,.24,.06,.02);e.rotation.z=-s*.4}
  if(kind==='mush'){const red=toon('#ff3f58');lined(dome,red,head,0,.06,0,.62,.5,.6);for(const [x,y,z] of [[0,.5,.2],[.33,.3,.38],[-.36,.32,.34],[.42,.28,-.2],[-.4,.3,-.22],[0,.38,-.42]])mesh(ball,white,head,x,y,z,.1,.09,.1)}
  if(kind==='butter')two(s=>{const a=mesh(tube,dark,head,s*.15,.46,0,.02,.26,.02);a.rotation.z=-s*.4;mesh(ball,gold,head,s*.21,.59,0,.06);const g=group(body,s*.08,.56,-.22);mesh(ball,pink,g,s*.36,.2,0,.36,.3,.03);mesh(ball,gold,g,s*.28,-.16,0,.24,.2,.03);mesh(ball,white,g,s*.4,.22,-.02,.14,.12,.03);moving.push((t,r)=>g.rotation.y=s*(.25+Math.sin(t*(6+r*6))*.35))});
  if(kind==='fin'){const f=lined(cone,m,head,0,.46,-.08,.07,.42,.24,.02);f.rotation.x=-.35}
  if(kind==='horns')two(s=>{const h=lined(cone,toon('#ffd98a'),head,s*.25,.42,0,.09,.36,.09,.02);h.rotation.z=-s*.3})
 };
 if(k.hood){lined(ball,cloth,head,0,0,0,.41,.38,.38);ears(k.ear||(sorts.includes(k.head)?k.head:''),k.earc?toon(k.earc):cloth)}
 else{
  lined(ball,skin,head,0,-.02,0,.37,.34,.34);
  if(!k.helmet){const h=lined(new T.SphereGeometry(1,24,12,0,TAU,0,PI*.56),hair,head,0,.02,-.03,.4,.38,.39);h.rotation.x=-.5;
   if(sorts.includes(k.head)&&!['ghutra','shemagh','bukhnuq'].includes(k.hat))ears(k.head,hair);
   if(k.head==='curly')for(let i=0;i<13;i++){const a=i/13*TAU;mesh(ball,hair,head,Math.cos(a)*.3,.17+(i%2)*.09,Math.sin(a)*.27-.06,.14)}
   if(k.head==='spiky')for(let i=0;i<9;i++){const a=i/8*TAU,m=mesh(cone,hair,head,i<8?Math.cos(a)*.22:0,.36+(i<8?0:.08),i<8?Math.sin(a)*.2-.04:0,.12,.34,.12);if(i<8){m.rotation.z=-Math.cos(a)*.6;m.rotation.x=Math.sin(a)*.6}}
   if(k.head==='pony'){const p=group(head,0,.16,-.36);lined(ball,hair,p,0,-.16,-.06,.12,.27,.12,.025);mesh(ball,toon('#ff4fa3'),p,0,.04,0,.08);moving.push((t,r)=>p.rotation.x=.3+r*.5+Math.sin(t*9)*.12*r)}
   if(k.head==='long')lined(ball,hair,head,0,-.2,-.17,.37,.46,.22,.03)}
 }
 mesh(ball,skin,head,0,-.03,.17,.31,.27,.235);
 const eyeM=k.eyes==='star'?gold:k.eyes==='cat'?toon('#2f9e5a'):dark,big=k.eyes==='big'?1.35:1,tall=['happy','sleepy'].includes(k.eyes)?.016:.056*big;
 const eyes=two(s=>{const e=mesh(small,eyeM,head,s*.115,0,.385,.042*big,tall,.025);e.userData.tall=tall;if(tall>.03)mesh(small,flat('#ffffff'),e,.3,.4,.7,.32,.28,.3);mesh(small,toon('#ff9ab5'),head,s*.2,-.1,.33,.05,.032,.02);return e});
 if(k.mask)mesh(ball,cloth,head,0,-.15,.19,.305,.15,.235);else{const g=mesh(new T.TorusGeometry(.055,.014,6,14,PI),dark,head,0,-.07,.402);g.rotation.z=PI}
 if(k.helmet){const g=mesh(ball,new T.MeshBasicMaterial({color:'#cdefff',transparent:true,opacity:.26,depthWrite:false}),head,0,.02,.02,.5);g.renderOrder=3;mesh(hoop(.3,.05),white,head,0,-.36)}
 if(k.ant)two(s=>{const a=mesh(tube,dark,head,s*.17,.46,0,.02,.26,.02);a.rotation.z=-s*.35;mesh(ball,dark,head,s*.22,.59,0,.06)});
 if(k.spikes){for(let i=0;i<4;i++){const s=mesh(cone,deep,head,0,.36-i*.2,-.16-Math.sin(i*.8)*.24,.07,.2,.1);s.rotation.x=-.4-i*.4}const t=mesh(cone,cloth,body,0,.26,-.36,.13,.46,.13);t.rotation.x=-1.9}
 const tail=group(body,0,.36,-.2);if(k.head==='cat'&&!k.helmet&&!k.ear&&!k.spikes&&!k.cape){const c=new T.CatmullRomCurve3([[0,0,0],[0,.02,-.2],[0,.16,-.34],[0,.38,-.34],[0,.5,-.24]].map(a=>new T.Vector3(...a)));mesh(new T.TubeGeometry(c,18,.055,8),k.hood?cloth:hair,tail);mesh(ball,k.hood?toon(shade(k.cloth,.2)):hair,tail,0,.5,-.24,.075)}
 // القبعات.
 const h=group(head,0,k.hood||k.helmet?.27:.24,-.02),ringOf=(m,n,r,y,f)=>{for(let i=0;i<n;i++){const a=i/n*TAU;f(Math.cos(a)*r,y,Math.sin(a)*r,i)}},stick=(m,y,l)=>mesh(tube,m,h,0,y,0,.022,l,.022);
 const spin=(m,y)=>{const g=group(h,0,y);two(s=>mesh(ball,m,g,s*.15,0,0,.16,.025,.06));moving.push(t=>g.rotation.y=t*9)};
 ({cap(){lined(dome,toon('#3fa9ff'),h,0,-.04,0,.39,.3,.38);mesh(ball,toon('#2a7fd1'),h,0,-.02,.36,.26,.04,.22)},beanie(){lined(dome,toon('#ff4fa3'),h,0,-.02,0,.4,.32,.39);mesh(hoop(.38,.06),gold,h);mesh(ball,white,h,0,.34,0,.1)},
  party(){lined(cone,toon('#b48bff'),h,0,.32,0,.2,.56,.2);mesh(ball,gold,h,0,.6,0,.07)},flower(){ringOf(0,10,.36,.02,(x,y,z,i)=>mesh(ball,toon(['#ff6fae','#ffd23f','#7ef3ff'][i%3]),h,x,y,z,.085))},
  cowboy(){lined(tube,toon('#a0612f'),h,0,.02,0,.58,.05,.5);lined(ball,toon('#a0612f'),h,0,.16,0,.3,.24,.28);mesh(hoop(.3,.035),toon('#5a3418'),h,0,.08)},wizard(){lined(tube,toon('#5b3fd1'),h,0,.02,0,.52,.05,.5);const c=lined(cone,toon('#5b3fd1'),h,0,.46,-.03,.35,.88,.35);c.rotation.x=-.12;mesh(ball,gold,h,.1,.36,.2,.06);mesh(ball,gold,h,-.12,.5,-.16,.06)},
  phones(){mesh(new T.TorusGeometry(.42,.045,8,22,PI),dark,h,0,-.22);two(s=>lined(ball,toon('#ff4fa3'),h,s*.42,-.25,0,.09,.15,.13,.02))},crown(){mesh(hoop(.3,.055),toon('#f2b705'),h,0,.08);ringOf(0,7,.3,.2,(x,y,z)=>mesh(cone,toon('#f2b705'),h,x,y,z,.085,.24,.085));mesh(ball,toon('#ff4fa3'),h,0,.1,.32,.06)},
  icecrown(){mesh(hoop(.32,.05),toon('#6fd0ff'),h,0,.06);ringOf(0,8,.31,.24,(x,y,z,i)=>mesh(cone,toon('#bff1ff'),h,x,y,z,.075,.3+(i%2)*.14,.075))},ghutra(){lined(dome,white,h,0,-.18,-.03,.46,.38,.45);lined(ball,white,h,0,-.38,-.2,.45,.42,.26,.03);for(const y of [.1,.17])mesh(hoop(.33,.035),dark,h,0,y,-.03)},
  propeller(){lined(dome,toon('#ff5d73'),h,0,0,0,.36,.28,.36);stick(dark,.34,.16);spin(toon('#5fe08a'),.42)},straw(){lined(dome,toon('#ff4a63'),h,0,-.02,0,.39,.46,.38);ringOf(0,7,.3,.2,(x,y,z)=>mesh(small,toon('#ffe9a0'),h,x,y,z,.03,.045,.03));ringOf(0,5,.09,.44,(x,y,z)=>mesh(ball,toon('#5fbf4a'),h,x,y,z,.09,.03,.09))},
  duck(){lined(ball,toon('#ffd83d'),h,0,.16,-.02,.2,.15,.25);lined(ball,toon('#ffd83d'),h,0,.36,.13,.14);mesh(ball,toon('#ff8a2b'),h,0,.34,.28,.07,.03,.07)},halo(){const g=mesh(hoop(.3,.04),flat('#fff3a0'),h,0,.38);moving.push(t=>g.position.y=.38+Math.sin(t*3)*.03)},
  flame(){[['#ff4a2b',1],['#ff9f1f',.72],['#ffef7a',.42]].forEach(([q,z],i)=>{const f=mesh(cone,flat(q),h,0,.3*z+.04,i*.05-.04,.3*z,.72*z,.3*z);moving.push(t=>f.scale.y=.72*z*(1+Math.sin(t*11+i)*.12))})},pirate(){lined(ball,toon('#2b2533'),h,0,.1,0,.56,.2,.26);mesh(ball,gold,h,0,.14,.25,.08)},
  horns(){two(s=>{const c=lined(cone,toon('#ff9d4a'),h,s*.32,.2,0,.1,.46,.1,.02);c.rotation.z=-s*.45})},antenna(){stick(toon('#5a6b93'),.24,.34);mesh(ball,toon('#ff4f6d'),h,0,.44,0,.09)},shemagh(){const m=new T.MeshToonMaterial({gradientMap:steps,map:paint('shemagh',256,256,c=>{c.fillStyle='#fffaf2';c.fillRect(0,0,256,256);c.fillStyle='#e02f3d';for(let i=0;i<32;i++)for(let j=0;j<32;j++)if((i+j)%2)c.fillRect(i*8,j*8,7,7)})});lined(dome,m,h,0,-.18,-.03,.46,.38,.45);lined(ball,m,h,0,-.38,-.2,.45,.42,.26,.03);for(const y of [.1,.17])mesh(hoop(.33,.035),dark,h,0,y,-.03)},
  starband(){mesh(new T.TorusGeometry(.41,.03,8,22,PI),gold,h,0,-.16,.02);const g=starGeo(T);[-1,0,1].forEach(i=>{const s=lined(g,gold,h,i*.24,.2+(i?0:.1),.06,.13,.13,.13,.02);s.rotation.z=-i*.35;moving.push(t=>s.position.y=.2+(i?0:.1)+Math.sin(t*4+i)*.012)})},
  pompom(){const m=toon('#2f86d6');lined(dome,m,h,0,-.02,0,.41,.36,.4);two(s=>{lined(ball,m,h,s*.38,-.17,-.01,.08,.2,.17,.02);const g=group(h,s*.4,-.32,.02);mesh(tube,gold,g,0,-.09,0,.016,.18,.016);mesh(ball,gold,g,0,-.21,0,.07);moving.push((t,r)=>g.rotation.x=Math.sin(t*5+s)*.12+r*.5)});ringOf(0,14,.39,.03,(x,y,z)=>mesh(small,white,h,x,y,z,.085));mesh(ball,gold,h,0,.4,0,.12)},
  hilal(){mesh(hoop(.35,.035),gold,h,0,-.02,-.02);const g=new T.Group();g.position.set(0,.3,.05);h.add(g);const m=lined(hilalGeo(T),toon('#ffe27a',{emissive:'#7a5200'}),g,0,0,0,.25,.25,.25,.02);m.rotation.z=PI/2;mesh(starGeo(T),white,g,0,.08,0,.09,.09,.09);moving.push(t=>g.rotation.y=Math.sin(t*1.5)*.5)},
  gahfiya(){lined(dome,new T.MeshToonMaterial({gradientMap:steps,map:paint('gahfiya',256,64,c=>{c.fillStyle='#fffdf6';c.fillRect(0,0,256,64);c.strokeStyle='#d9a441';c.lineWidth=5;for(const y of [16,44]){c.beginPath();for(let i=0;i<=32;i++)c.lineTo(i*8,y+(i%2?-7:7));c.stroke()}})}),h,0,-.03,-.02,.37,.25,.36);mesh(hoop(.365,.022),gold,h,0,-.02,-.02)},flagcap(){lined(dome,new T.MeshToonMaterial({gradientMap:steps,map:paint('flagcap',128,64,c=>{['#0a8f4d','#ffffff','#d8202f'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,i*21.4,128,22)})})}),h,0,-.04,0,.39,.31,.38);mesh(ball,toon('#17131c'),h,0,-.02,.36,.27,.04,.23);mesh(ball,gold,h,0,.28,0,.045)},
  bukhnuq(){const m=toon('#2a1a3c');lined(dome,m,h,0,-.2,-.05,.47,.41,.45);lined(ball,m,h,0,-.42,-.2,.46,.44,.27,.03);const f=mesh(new T.TorusGeometry(.31,.05,8,30),gold,h,0,-.27,.23);f.scale.y=1.05;lined(ball,m,body,0,.72,.05,.31,.13,.27,.02);mesh(hoop(.29,.02),gold,body,0,.68,.05);const j=mesh(ball,pink,h,0,.05,.3,.05,.06,.03)},
  muffs(){mesh(new T.TorusGeometry(.42,.045,8,22,PI),toon('#8a5bff'),h,0,-.22);two(s=>lined(ball,toon('#ffc1dc'),h,s*.42,-.25,0,.12,.16,.16,.02))},chef(){lined(tube,white,h,0,.14,0,.27,.26,.27);ringOf(0,5,.17,.34,(x,y,z)=>mesh(ball,white,h,x,y,z,.17))}})[k.hat]?.();
 // الإكسسوارات اللي تبين من ورا.
 if(k.cape){const g=group(body,0,.68,-.2);mesh(new T.CylinderGeometry(.2,.4,.62,14,1,true,PI*.62,PI*.76),new T.MeshToonMaterial({color:k.cape,gradientMap:steps,side:T.DoubleSide}),g,0,-.3,.17);moving.push((t,r)=>g.rotation.x=.1+r*.55+Math.sin(t*8)*.06*(.3+r))}
 const wing={wings:['#d8f4ff','#b8ecff'],sunwing:['#ffac5a','#ffe776'],aurora:['#6affeb','#9d69ff'],dragonwing:['#a32242','#7d1730']}[k.acc];
 if(wing)two(s=>{const g=group(body,s*.1,.56,-.22);mesh(ball,toon(wing[0]),g,s*.32,.16,0,.34,.15,.03).rotation.z=s*.5;mesh(ball,toon(wing[1]),g,s*.24,-.08,0,.25,.11,.03).rotation.z=-s*.3;moving.push((t,r)=>g.rotation.y=s*(.25+Math.sin(t*(7+r*8))*.35))});
 const orbit={orbit:['#ff99db','#ffdc48'],comet:['#fff5aa','#ff9061','#f36eff'],bolt:['#ffe84d','#ffffff'],bubbles:['#c9f7ff','#8fe6ff'],snow:['#eafaff','#bff1ff']}[k.acc];
 if(orbit){const g=group(body,0,.7);for(let i=0;i<6;i++){const a=i/6*TAU;mesh(small,flat(orbit[i%orbit.length]),g,Math.cos(a)*.62,(i%3-1)*.22,Math.sin(a)*.62,.055+(i%2)*.025)}moving.push(t=>g.rotation.y=t*1.8)}
 ({backpack(){lined(ball,toon('#ff8a3c'),body,0,.47,-.24,.2,.22,.13);mesh(ball,gold,body,0,.42,-.35,.1,.07,.04)},scarf(){mesh(hoop(.21,.07),toon('#ff5c6c'),body,0,.69);const s=group(body,.1,.66,-.2);mesh(ball,toon('#ff5c6c'),s,0,-.16,-.03,.07,.19,.03);moving.push((t,r)=>s.rotation.x=.2+r*.9+Math.sin(t*10)*.15*r)},
  bow(){two(s=>{const c=lined(cone,toon('#ff4fa3'),head,.2+s*.1,.33,.08,.09,.17,.07,.015);c.rotation.z=s*PI/2});mesh(ball,gold,head,.2,.33,.1,.05)},medal(){mesh(ball,gold,body,0,.46,.21,.09,.09,.03)},sword(){const g=group(body,0,.5,-.24);g.rotation.z=.6;lined(pill,toon('#46e6b4'),g,0,-.02,0,.05,.2,.03,.015);mesh(ball,gold,g,0,.36,0,.12,.03,.04);mesh(tube,toon('#8f5b2f'),g,0,.45,0,.03,.16,.03)},
  balloon(){const g=group(body,-.26,.5);mesh(tube,white,g,-.12,.5,0,.008,.9,.008).rotation.z=.25;lined(ball,toon('#ff4f7f'),g,-.24,1.1,0,.2,.25,.2,.02);moving.push((t,r)=>{g.rotation.x=-r*.4;g.rotation.z=Math.sin(t*1.5)*.08})},
  lamp(){const g=group(body,.36,.42,.06);mesh(tube,toon('#8a5a24'),g,0,-.16,0,.09,.03,.09);mesh(tube,flat('#fff2b0'),g,0,-.07,0,.07,.15,.07);mesh(cone,toon('#8a5a24'),g,0,.05,0,.1,.09,.1);const f=mesh(ball,flat('#ff9f2e'),g,0,-.07,.05,.035,.06,.03);moving.push((t,r)=>{g.rotation.x=Math.sin(t*4)*.08-r*.3;f.scale.y=.06*(1+Math.sin(t*13)*.18)})},
  fanous(){const g=group(body,.38,.52,.06),b=mesh(new T.CylinderGeometry(1,.68,1,6),flat('#ff5d73'),g,0,-.16,0,.13,.24,.13);mesh(new T.CylinderGeometry(1,.68,1,6),flat('#fff2b0'),g,0,-.16,.045,.075,.18,.085);mesh(cone,gold,g,0,.02,0,.15,.13,.15);mesh(tube,gold,g,0,-.3,0,.11,.04,.11);mesh(new T.TorusGeometry(.04,.012,6,12),gold,g,0,.11,0);moving.push((t,r)=>{g.rotation.x=Math.sin(t*4)*.1-r*.3;b.scale.y=.24+Math.sin(t*7)*.004})},
  marsh(){const g=group(body,.36,.4,.1);g.rotation.z=-.22;mesh(tube,toon('#9a6238'),g,0,.3,0,.02,.95,.02);[['#fffaf0',.8],['#ffd9e8',.62]].forEach(([q,y])=>lined(tube,toon(q),g,0,y,0,.09,.14,.09,.018));moving.push((t,r)=>g.rotation.x=Math.sin(t*3)*.06-r*.25)},
  // رجل الثلج الصغير ينط جنبه.
  snowpal(){const g=group(body,.62,0,.05),o=toon('#ff8a2b');lined(ball,white,g,0,.17,0,.19,.17,.19,.02);lined(ball,white,g,0,.42,0,.14,.13,.14,.02);mesh(hoop(.115,.035),toon('#ff4f6d'),g,0,.32,0);const n=mesh(cone,o,g,0,.42,.19,.03,.13,.03);n.rotation.x=PI/2;two(s=>mesh(small,dark,g,s*.05,.47,.125,.02,.026,.014));for(const y of [.2,.12])mesh(small,dark,g,0,y,.185,.018);mesh(dome,toon('#2f86d6'),g,0,.47,0,.13,.12,.13);mesh(ball,gold,g,0,.61,0,.035);moving.push((t,r)=>{g.position.y=Math.abs(Math.sin(t*(3+r*4)))*.12;g.rotation.z=Math.sin(t*3)*.08})},
  eidbag(){const g=group(body,.38,.42,.06),p=toon('#ff4f8b');lined(ball,gold,g,0,-.1,0,.18,.17,.12,.02);mesh(ball,p,g,0,-.01,0,.185,.08,.125);const q=mesh(new T.TorusGeometry(.12,.018,6,16,PI),p,g,0,.04,0);mesh(starGeo(T),white,g,0,-.12,.12,.07,.07,.07);moving.push((t,r)=>g.rotation.x=Math.sin(t*5)*.08-r*.3)},
  qbag(){const g=group(body,.38,.4,.06);lined(ball,toon('#8e2f8a'),g,0,-.1,0,.17,.2,.14,.02);mesh(tube,gold,g,0,.07,0,.1,.05,.1);[['#ffd23f',-.06],['#ff5d73',.01],['#5ef0bf',.07]].forEach(([q,x],i)=>mesh(small,toon(q),g,x,.13+(i%2)*.03,0,.055));moving.push((t,r)=>g.rotation.x=Math.sin(t*5)*.08-r*.3)},
  kwflag(){const g=group(body,.36,.36,.06);mesh(tube,toon('#c99a5a'),g,0,.42,0,.022,1.1,.022);const m=new T.MeshBasicMaterial({side:T.DoubleSide,map:paint('kwFlagHand',240,120,(c,w=240,h=120)=>{['#0a8f4d','#ffffff','#d8202f'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,h*i/3,w,h/3+1)});c.fillStyle='#17131c';c.beginPath();c.moveTo(0,0);c.lineTo(w/4,h/3);c.lineTo(w/4,h*2/3);c.lineTo(0,h);c.fill()})}),f=mesh(new T.PlaneGeometry(.72,.38,4,1).translate(.36,0,0),m,g,0,.77,0);moving.push((t,r)=>{f.rotation.y=Math.sin(t*4)*.35+r*.6;g.rotation.z=-.12+Math.sin(t*3)*.06})},
  glasses(){two(s=>mesh(new T.TorusGeometry(.08,.014,6,18),dark,head,s*.115,0,.405))},sun(){two(s=>mesh(ball,dark,head,s*.115,0,.39,.1,.07,.035));mesh(tube,dark,head,0,.02,.405,.012,.1,.012).rotation.z=PI/2}})[k.acc]?.();
 return{legs,arms,head,eyes,tail,pet:k.pet,petk:k.petk,grow:k.grow,tick(t,run){for(const f of moving)f(t,run)}}
}
// الرفيق يمشي ورا صاحبه: لونه وأذانه من رفيقه الحقيقي، ويكبر ويلبس مثله.
export function makePet(T,{mesh,lined,toon,flat,ball,small,cone,tube},{pet,petk='',grow=0},into){
 const g=new T.Group(),two=f=>[-1,1].map(f),dark=flat('#241038'),skin=toon(pet),gold=toon('#ffd23f'),pink=toon('#ff9ecb');into.add(g);g.scale.setScalar(.92+Math.max(0,Math.min(4,grow|0))*.13);
 const body=lined(ball,skin,g,0,.2,0,.27,.21,.26,.025);two(s=>{mesh(small,dark,g,s*.09,.23,.235,.03,.042,.02);mesh(small,toon('#ff9ab5'),g,s*.15,.17,.215,.03,.02,.015)});
 if(petk==='cat'||petk==='tail')two(s=>{lined(cone,skin,g,s*.14,.42,0,.08,.17,.06,.02).rotation.z=-s*.3});
 else if(petk==='bear')two(s=>lined(ball,skin,g,s*.17,.37,0,.085,.085,.06,.02));
 else if(petk==='bunny')two(s=>{lined(ball,skin,g,s*.09,.5,0,.05,.17,.04,.02).rotation.z=-s*.15;mesh(ball,pink,g,s*.09,.5,.025,.027,.11,.03)});
 else if(petk==='unicorn')lined(cone,gold,g,0,.48,.05,.05,.24,.05,.015);
 else if(petk==='dragon')two(s=>{lined(cone,gold,g,s*.12,.43,0,.045,.16,.045,.015);const w=mesh(ball,toon('#a32242'),g,s*.3,.3,-.12,.17,.08,.02);w.rotation.z=s*.5});
 else if(petk==='wings'||petk==='bee')two(s=>{const w=mesh(ball,toon('#d8f4ff'),g,s*.28,.33,-.1,.16,.09,.02);w.rotation.z=s*.5});
 else if(petk==='crown'||petk==='stars')mesh(ball,gold,g,0,.45,0,.07);
 else{mesh(ball,toon('#99ce61'),g,.06,.45,0,.1,.035,.055).rotation.z=.5;mesh(tube,toon('#5a9b3a'),g,0,.41,0,.014,.07,.014)}
 if(grow>0)two(s=>{const c=mesh(cone,toon('#ff4fa3'),g,.17+s*.055,.36,.1,.045,.09,.03);c.rotation.z=s*Math.PI/2});
 if(grow>1){const t=mesh(new T.TorusGeometry(.225,.035,8,24).rotateX(Math.PI/2),gold,g,0,.13)}
 if(grow>2)mesh(ball,toon('#ff4f7f'),g,0,.2,-.17,.24,.21,.13);
 if(grow>3)for(let i=0;i<6;i++){const a=i/6*Math.PI*2;mesh(cone,gold,g,Math.cos(a)*.11,.46,Math.sin(a)*.11,.035,.12,.035)}
 return body
}
// شبح: نفس الجسم بس يشف. كل مادة تنسخ مرة وحدة، عشان ما تشف الباقي.
export function haunt(o,alpha=.42){
 const seen=new Map;o.traverse(m=>{if(!m.isMesh&&!m.isSprite)return;const own=k=>{if(!seen.has(k)){const c=k.clone();c.transparent=true;c.opacity=Math.min(k.opacity,1)*alpha;c.userData={...k.userData};seen.set(k,c)}return seen.get(k)};m.material=Array.isArray(m.material)?m.material.map(own):own(m.material);m.castShadow=false;m.renderOrder=3});
 return()=>{for(const c of seen.values())c.dispose()}
}

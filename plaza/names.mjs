// ألقاب جاهزة وفحص اللقب، للساحات وغرف السباق.
export const aliases='فستق توت لوز مشمش مانجو خوخ بندق فراولة كيوي كرز عنب موز بطيخ جوز ليمون تين رمان تمر عسل سكر فلفل نعناع قرفة زعفران'.split(' ');
export function nickname(raw){
 if(typeof raw!=='string'||raw.length>36)return '';
 const n=raw.normalize('NFKC').trim().replace(/ +/g,' ');
 if(!/^[a-zA-Zء-غف-ي ]{2,12}$/.test(n)||/https?|www|سناب|انستا|واتس|إدارة|ادارة|المشرف|admin|moderator/i.test(n.replaceAll(' ','')))return '';
 return n
}
// رقم الدعوة ٤ أرقام عشان الأطفال. الأرقام اللي توها انتهت ما ترجع بسرعة، عشان دعوة قديمة ما توديهم لغرفة ناس ثانين.
export class Numbers{
 constructor(){this.old=[]}
 take(used){let n;do n=String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000);while(used(n)||this.old.includes(n));return n}
 done(n){this.old.push(n);if(this.old.length>2000)this.old.shift()}
}
// التخمين: ٨ أرقام غلط بالدقيقة و٤٠ بالساعة للجهة الوحدة، و١٢٠ بالدقيقة لكل الناس. بالذاكرة بس.
export class Guard{
 constructor(){this.map=new Map();this.all=[]}
 ok(from=''){const now=Date.now(),a=(this.map.get(from)||[]).filter(t=>t>now-3600000);this.all=this.all.filter(t=>t>now-60000);return a.length<40&&a.filter(t=>t>now-60000).length<8&&this.all.length<120}
 miss(from=''){
  const now=Date.now(),a=(this.map.get(from)||[]).filter(t=>t>now-3600000);a.push(now);this.map.set(from,a);this.all.push(now);
  if(this.map.size>500)for(const [k,v] of this.map)if(v.at(-1)<now-3600000)this.map.delete(k);
  // نبقى صاحين دقيقة، وإلا العداد ينمسح مع نوم الخدمة.
  clearTimeout(this.awake);this.awake=setTimeout(()=>{},60000)
 }
}

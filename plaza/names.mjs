// ألقاب جاهزة وفحص اللقب، للساحات وغرف السباق.
export const aliases='فستق توت لوز مشمش مانجو خوخ بندق فراولة كيوي كرز عنب موز بطيخ جوز ليمون تين رمان تمر عسل سكر فلفل نعناع قرفة زعفران'.split(' ');
export function nickname(raw){
 if(typeof raw!=='string'||raw.length>36)return '';
 const n=raw.normalize('NFKC').trim().replace(/ +/g,' ');
 if(!/^[a-zA-Zء-غف-ي ]{2,12}$/.test(n)||/https?|www|سناب|انستا|واتس|إدارة|ادارة|المشرف|admin|moderator/i.test(n.replaceAll(' ','')))return '';
 return n
}

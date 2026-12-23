// ألعاب غرفة الربع. نفس القائمة للخدمة وللعبة.
// ثواني كل لعبة وقت.
export const TIMED={boss:75,run:60,stack:60,math:60,merge:90,blocks:90,ice:100,sort:120};
// «اغلبوا العملاق»: الفريق كله ضد عملاق واحد. صحته على قد عدد اللاعبين وطول الجولة، وكل ضرباتهم تنجمع.
export const GIANT=2100;
export const giantHP=(n,len=TIMED.boss)=>Math.round(GIANT*Math.max(1,n)*len/TIMED.boss);
// ترتيبها مثل أرقام tables.mjs.
export const TABLED=['fruit','tune','hide','spy','swap','tag','city','ludo','cards'];
export const isGame=g=>typeof g==='string'&&(Object.hasOwn(TIMED,g)||TABLED.includes(g)||g==='obby');

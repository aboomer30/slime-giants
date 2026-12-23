// ألعاب غرفة الربع. نفس القائمة للخدمة وللعبة.
// ثواني كل لعبة وقت.
export const TIMED={run:60,stack:60,math:60,merge:90,blocks:90,ice:100,sort:120};
// ترتيبها مثل أرقام tables.mjs.
export const TABLED=['fruit','tune','hide','spy','swap','tag','city','ludo','cards'];
export const isGame=g=>typeof g==='string'&&(Object.hasOwn(TIMED,g)||TABLED.includes(g)||g==='obby');

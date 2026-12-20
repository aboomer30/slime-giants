// Render the original character from the same drawing routine as the game.
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await b.newPage();
  await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:fs.readFileSync('index.html','utf8').replace('window.__sg={','window.__sg={petArt,drawShape,'),contentType:'text/html'}):r.abort());
  await p.goto('http://127.0.0.1/');
  for(const size of [192,512]){
   const uri=await p.evaluate(n=>{
    const el=document.createElement('canvas');el.width=el.height=n;
    const c=el.getContext('2d');c.scale(n/512,n/512);
    const g=c.createLinearGradient(0,0,160,512);g.addColorStop(0,'#4f1f84');g.addColorStop(.7,'#be57c0');g.addColorStop(1,'#ff8eae');c.fillStyle=g;c.fillRect(0,0,512,512);
    for(const [x,y,r] of [[92,131,26],[385,96,20],[427,219,14],[98,363,14],[281,421,14],[392,367,25]])__sg.drawShape(c,'star',x,y,r,'#ffeb93');
    __sg.petArt(c,256,417,150,0,1);return el.toDataURL()
   },size);
   fs.writeFileSync('island-'+size+'.png',Buffer.from(uri.split(',')[1],'base64'))
  }
 }finally{await b.close()}
})()

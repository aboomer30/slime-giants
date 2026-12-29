# آلة صغيرة لكتابة موسيقى تلف بدون قطعة: نوتات ← midi ← fluidsynth ← mp3. يستعملها kashta.py و games.py.
# تحتاج: fluidsynth و FluidR3_GM.sf2 (رخصة MIT) و ffmpeg و numpy. كل ملف يدور من M لين M+طول الدورة (الأرقام بـplay/music.mjs).
import sys,os,random,struct,subprocess,tempfile,wave,numpy as np
SF=os.environ.get('SF','/usr/share/sounds/sf2/FluidR3_GM.sf2');M=.25;R=random.Random()
class Song:
  def __init__(s,bpm,bars,n=8,swing=0):s.bpm=bpm;s.bars=bars;s.n=n;s.swing=swing;s.ev=[];s.ch={}# n: كم ثُمن بالمازورة (٨ أو ٦)
  def inst(s,c,prog,vol,pan=64,rev=50):s.ch[c]=(prog,vol,pan,rev)
  def note(s,c,at,ln,p,v,jit=.012):# الوقت بالأثمان
    at+=s.swing*(1-abs(at%2-1));t=max(0,at+R.uniform(-jit,jit)*2);v=max(1,min(127,int(v+R.uniform(-5,5))));s.ev.append((t,1,c,p,v));s.ev.append((t+ln,0,c,p,0))
  def tune(s,c,bars,v,start=0,shift=0,leg=.94,grace=None):
    at=start*s.n
    for b in bars:
      k=0
      for p,l in b:
        if p:
          if grace and l>=3 and k==0:s.note(c,at-.28,.26,p+shift-grace,v-22,0)
          s.note(c,at,l*leg,p+shift,v+(6 if k==0 else 0))
        at+=l;k+=l
      assert abs(k-s.n)<1e-6,(b,k)
  def midi(s,path,times=3):
    T=480;L=s.bars*s.n;q=[]
    for c,(p,v,pan,rev) in s.ch.items():
      for a,b in ((7,v),(10,pan),(91,rev),(93,12)):q.append((0,0,bytes([0xB0|c,a,b])))
      if c!=9:q.append((0,0,bytes([0xC0|c,p])))
    for r in range(times):
      for t,on,c,p,v in s.ev:q.append((int((t+r*L)*T/2),1+on,bytes([(0x90 if on else 0x80)|c,p,v])))
    q.sort(key=lambda x:(x[0],x[1]));d=b'\0\xff\x51\x03'+int(6e7/s.bpm).to_bytes(3,'big');last=0
    def var(n):
      o=[n&127];n>>=7
      while n:o.append(n&127|128);n>>=7
      return bytes(o[::-1])
    for t,_,b in q:d+=var(t-last)+b;last=t
    d+=b'\0\xff\x2f\0';open(path,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,T)+b'MTrk'+struct.pack('>I',len(d))+d)
def render(s,out,n):
  L=s.bars*s.n/2*60/s.bpm
  with tempfile.TemporaryDirectory() as d:
    s.midi(d+'/a.mid');subprocess.run(['fluidsynth','-ni','-g','.5','-r','44100','-o','synth.reverb.room-size=.6','-o','synth.reverb.level=.5','-F',d+'/a.wav',SF,d+'/a.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    # ناخذ الدورة الثانية (فيها ذيل اللي قبلها)، وآخر ربع ثانية نمزجه مع اللي قبل بدايتها، فتلف بدون قطعة ولا طقة.
    w=wave.open(d+'/a.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).astype('f8');n0=round(L*44100);f=m=round(M*44100);y=x[n0:2*n0].copy();k=np.linspace(0,1,f)[:,None]
    y[-f:]=y[-f:]*(1-k)+x[n0-f:n0]*k
    o=wave.open(d+'/b.wav','wb');o.setparams((2,2,44100,0,'NONE',''));o.writeframes(np.concatenate([y[-m:],y,y[:m]]).round().astype('<i2').tobytes());o.close()
    v=subprocess.run(['ffmpeg','-i',d+'/b.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1];i=float(v.split('I:')[1].split()[0]);pk=float(v.split('Peak:')[1].split()[0]);g=min(-18-i,-1.5-pk)
    subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/b.wav','-af',f'volume={g:.2f}dB','-b:a','96k','-metadata','comment=Original music for Slime Giants; FluidR3 GM (MIT)',f'{out}/{n}.mp3'],check=True)
  print(n,'دورة',round(L,4),'ث، المستوى',i,'ذروة',pk,'رفع',round(g,1),os.path.getsize(f'{out}/{n}.mp3')//1024,'KB')
  return L

# موسيقى الكشتة: ألحان من عندنا (نهار بالطعوس، ليل عند النار، صبح الفقع). python3 kashta.py <مجلد الإخراج>
# تحتاج: fluidsynth و FluidR3_GM.sf2 (رخصة MIT) و ffmpeg. كل ملف يدور بدون قطعة: من M لين M+طول الدورة (الأرقام بـplay/music.mjs).
import sys,os,random,struct,subprocess,tempfile,wave,numpy as np
OUT=sys.argv[1];SF=os.environ.get('SF','/usr/share/sounds/sf2/FluidR3_GM.sf2');M=.25;R=random.Random(5)
C={'D':(50,[0,4,7]),'C':(48,[0,4,7]),'G':(43,[0,4,7]),'A':(45,[0,4,7]),'Em':(52,[0,3,7]),'Bm':(47,[0,3,7]),'Am':(45,[0,3,7]),'Dm':(50,[0,3,7]),'Bb':(46,[0,4,7]),'Gm':(43,[0,3,7]),'F':(41,[0,4,7])}
class Song:
  def __init__(s,bpm,bars):s.bpm=bpm;s.bars=bars;s.ev=[];s.ch={}
  def inst(s,c,prog,vol,pan=64,rev=50):s.ch[c]=(prog,vol,pan,rev)
  def note(s,c,at,ln,p,v,jit=.012):# الوقت بالأثمان
    t=max(0,at+R.uniform(-jit,jit)*2);v=max(1,min(127,int(v+R.uniform(-5,5))));s.ev.append((t,1,c,p,v));s.ev.append((t+ln,0,c,p,0))
  def tune(s,c,bars,v,start=0,shift=0,leg=.94,grace=None):
    at=start*8
    for b in bars:
      k=0
      for p,l in b:
        if p:
          if grace and l>=3 and k==0:s.note(c,at-.28,.26,p+shift-grace,v-22,0)
          s.note(c,at,l*leg,p+shift,v+(6 if k==0 else 0))
        at+=l;k+=l
      assert k==8,(b,k)
  def midi(s,path,times=3):
    T=480;L=s.bars*8;q=[]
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
def hands(s,b,pat,v):# طبلة وإيقاع: D دم، T تك، s شكّة، r رق
  for k,x in enumerate(pat):
    for y in x:
      n={'D':64,'T':62,'t':63,'s':70,'r':54,'k':60}.get(y)
      if n:s.note(9,b*8+k,.5,n,v*{'D':1.15,'T':.95,'t':.55,'s':.5,'r':.5,'k':.6}[y])
def day():
  s=Song(108,16);s.inst(0,24,92,50,45);s.inst(1,73,88,72,60);s.inst(2,32,96,64,20);s.inst(3,48,58,64,75);s.inst(4,24,74,88,45);s.inst(5,71,64,40,55);s.inst(9,0,84,64,35)
  ch='D C G D D C Em A Bm G D A Bm G C A'.split()
  A=[[(74,3),(76,1),(78,2),(81,2)],[(79,3),(76,1),(72,4)],[(71,2),(74,2),(79,3),(78,1)],[(78,2),(76,2),(74,4)],[(74,3),(76,1),(78,2),(81,2)],[(79,3),(81,1),(79,2),(76,2)],[(79,2),(78,2),(76,3),(74,1)],[(76,6),(0,2)]]
  B=[[(83,3),(81,1),(78,4)],[(79,2),(81,1),(83,1),(81,2),(79,2)],[(78,3),(76,1),(74,4)],[(76,2),(78,1),(79,1),(76,4)],[(83,3),(81,1),(78,4)],[(83,2),(86,2),(83,3),(81,1)],[(79,2),(76,2),(79,2),(81,2)],[(81,4),(0,1),(69,1),(71,1),(73,1)]]
  s.tune(1,A+B,84,grace=2);s.tune(5,B[:6],56,start=8,shift=-12);s.tune(4,A[:4],50,start=0,shift=-12,leg=.6)
  for b,c in enumerate(ch):
    r,t=C[c];r+=12 if r<45 else 0;x=[r,r+t[2],r+12,r+12+t[1],r+t[2],r+12,r+12+t[2]-12+12,r+12+t[1]]
    for k,p in enumerate(x):s.note(0,b*8+k,1.4,p,78 if k%4==0 else 58)
    bs=C[c][0]-12+(12 if C[c][0]<41 else 0);s.note(2,b*8,2.6,bs,92);s.note(2,b*8+3,.9,bs+7 if bs<36 else bs-5,70);s.note(2,b*8+4,2.6,bs,86);s.note(2,b*8+7,.8,bs+7 if bs<36 else bs-5,66)
    if b>=4:
      for p in t:s.note(3,b*8,7.8,r+12+p,46 if b<8 else 60,0)
    hands(s,b,['Ds','T','s','T','Ds','s','T','sk'] if b%4<3 else ['Ds','T','s','Tk','Ds','k','T','Tr'],74);s.note(9,b*8+2,.5,54,40);s.note(9,b*8+6,.5,54,44)
  return s
def night():
  s=Song(66,12);s.inst(0,24,100,52,75);s.inst(1,75,84,70,95);s.inst(2,42,66,60,80);s.inst(3,89,54,64,90);s.inst(4,46,52,92,95);s.inst(9,0,56,64,60)
  ch='Dm Bb Gm A Dm F Gm A Bb C Dm Dm'.split()
  mel=[[(69,3),(70,1),(69,4)],[(74,4),(72,2),(70,2)],[(70,3),(69,1),(67,4)],[(76,3),(74,1),(73,4)],[(74,3),(76,1),(77,4)],[(77,2),(76,1),(74,1),(72,4)],[(74,3),(72,1),(70,2),(69,2)],[(69,6),(0,2)],[(70,2),(74,2),(77,4)],[(76,2),(79,2),(76,4)],[(77,3),(76,1),(74,4)],[(0,4),(67,2),(65,2)]]
  s.tune(1,mel,74,grace=1)
  for b,c in enumerate(ch):
    r,t=C[c];r+=12 if r<45 else 0
    for k,p in enumerate([r,r+t[2],r+12,r+12+t[1],r+12+t[2],r+12+t[1],r+12,r+t[2]]):s.note(0,b*8+k,2.6,p,74 if k==0 else 50+4*(k==4),.03)
    for p in t:s.note(3,b*8,7.9,r+p+(12 if r+p<55 else 0),52,0)
    s.note(2,b*8,7.6,r-12 if r>=48 else r,58,0);s.note(9,b*8,.5,64,38);s.note(9,b*8+3,.5,63,20);s.note(9,b*8+5,.5,62,24)
    if b in(3,7,11):
      for k in range(4):s.note(4,b*8+4+k,2,r+12+(t+[12])[k],44)
  return s
def dawn():
  s=Song(100,16);s.inst(0,45,96,48,45);s.inst(1,9,50,80,70);s.inst(2,45,92,64,30);s.inst(3,73,78,70,60);s.inst(4,12,72,44,45);s.inst(5,48,46,64,75);s.inst(9,0,66,64,30)
  ch='G G C D G Em Am D C G Am D C Bm Am G'.split()
  mel=[[(79,1),(0,1),(79,1),(81,1),(83,2),(79,2)],[(86,2),(83,2),(79,2),(0,2)],[(84,1),(0,1),(84,1),(83,1),(81,2),(76,2)],[(81,2),(78,2),(74,2),(0,2)],[(79,1),(0,1),(79,1),(81,1),(83,2),(79,2)],[(88,2),(86,2),(83,2),(0,2)],[(84,1),(83,1),(81,1),(79,1),(81,2),(84,2)],[(86,4),(0,4)],
   [(88,2),(84,1),(86,1),(88,2),(84,2)],[(86,2),(83,1),(84,1),(86,2),(83,2)],[(84,2),(81,1),(83,1),(84,2),(81,2)],[(81,1),(83,1),(84,1),(86,1),(81,4)],[(88,3),(86,1),(84,2),(88,2)],[(86,3),(84,1),(83,2),(86,2)],[(84,1),(83,1),(81,1),(79,1),(78,2),(81,2)],[(79,4),(0,4)]]
  s.tune(3,mel,76,leg=.72);s.tune(1,mel,52,leg=.8);s.tune(4,mel[:8],58,shift=-12,leg=.5)
  for b,c in enumerate(ch):
    r,t=C[c]
    if b==14:
      for k,(rr,tt) in enumerate([C['Am'],C['D']]):
        s.note(2,b*8+k*4,1,rr,84);[s.note(0,b*8+k*4+2,.7,rr+12+p,56) for p in tt]
    else:
      s.note(2,b*8,1,r,88);s.note(2,b*8+4,1,r+7 if r<45 else r-5,76)
      for k in (2,6):[s.note(0,b*8+k,.7,(r if r>=47 else r+12)+p+(0 if r>=52 else 0),58) for p in t]
    if b>=8:
      for p in t:s.note(5,b*8,7.7,(r if r>=47 else r+12)+12+p,46,0)
    for k in range(8):s.note(9,b*8+k,.4,70,40 if k%2==0 else 26)
    s.note(9,b*8+2,.5,60,46);s.note(9,b*8+6,.5,60,50);s.note(9,b*8+7,.5,61,30)
  return s
os.makedirs(OUT,exist_ok=True)
for n,f in (('day',day),('night',night),('dawn',dawn)):
  if len(sys.argv)>2 and n not in sys.argv[2:]:continue
  s=f();L=s.bars*4*60/s.bpm
  with tempfile.TemporaryDirectory() as d:
    s.midi(d+'/a.mid');subprocess.run(['fluidsynth','-ni','-g','.5','-r','44100','-o','synth.reverb.room-size=.6','-o','synth.reverb.level=.5','-F',d+'/a.wav',SF,d+'/a.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    # ناخذ الدورة الثانية (فيها ذيل اللي قبلها)، وآخر ربع ثانية نمزجه مع اللي قبل بدايتها، فتلف بدون قطعة ولا طقة.
    w=wave.open(d+'/a.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).astype('f8');n0=round(L*44100);f=m=round(M*44100);y=x[n0:2*n0].copy();k=np.linspace(0,1,f)[:,None]
    y[-f:]=y[-f:]*(1-k)+x[n0-f:n0]*k
    o=wave.open(d+'/b.wav','wb');o.setparams((2,2,44100,0,'NONE',''));o.writeframes(np.concatenate([y[-m:],y,y[:m]]).round().astype('<i2').tobytes());o.close()
    v=subprocess.run(['ffmpeg','-i',d+'/b.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1];i=float(v.split('I:')[1].split()[0]);pk=float(v.split('Peak:')[1].split()[0]);g=min(-18-i,-1.5-pk)
    subprocess.run(['ffmpeg','-v','error','-y','-i',d+'/b.wav','-af',f'volume={g:.2f}dB','-b:a','96k','-metadata','comment=Original music for Slime Giants; FluidR3 GM (MIT)',f'{OUT}/{n}.mp3'],check=True)
  print(n,'دورة',round(L,4),'ث، المستوى',i,'ذروة',pk,'رفع',round(g,1),os.path.getsize(f'{OUT}/{n}.mp3')//1024,'KB')

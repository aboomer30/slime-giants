# كل مقاطع الرفيق بالصوت المختار، ويعيد اللي نطقه ضعيف لين يضبط: python record.py <مجلد النماذج> <مجلد الإخراج> [key1,key2]
# يحفظ أحسن محاولة wav والدرجات بـ scores.json، ويكمل من مكانه. القراءة أول: README.md بنفس المجلد.
import sys,time,json,os,re,torch,soundfile as sf,torchaudio.functional as F
H=os.path.dirname(os.path.abspath(__file__))+'/';R=os.path.abspath(sys.argv[1])+'/';sys.path[:0]=[R+'OmniVoice',H];torch.set_num_threads(int(os.environ.get('TH','4')))
from omnivoice import OmniVoice
from transformers import Wav2Vec2ForCTC
from score import sim
out=os.path.abspath(sys.argv[2])+'/';os.makedirs(out,exist_ok=True);J=out+'scores.json';S=json.load(open(J)) if os.path.exists(J) else {}
N=json.load(open(os.environ.get('NJ',H+'say.json')));LEX=json.load(open(H+'lex.json'))
def say(x):
  for a,b in LEX.items():x=re.sub(r'(?<![\u0621-\u0652])'+a+r'(?![\u0621-\u0652])',b,x)
  return x
ks=sys.argv[3].split(',') if len(sys.argv)>3 else sorted(N,key=lambda k:len(N[k]))
m=OmniVoice.from_pretrained(R+'omni',device_map='cpu',dtype=torch.bfloat16);p=m.create_voice_clone_prompt(ref_audio=H+'ref.flac',ref_text='هلا والله! شلونك اليوم؟ يلا نلعب مع بعض، ونستانس وايد!')
D={i:t for t,i in json.load(open(R+'ph/vocab.json')).items()};A=Wav2Vec2ForCTC.from_pretrained(R+'ph/').eval()
def ph(w):
  if len(w)<2400:return ''
  w=F.resample(torch.tensor(w).float(),24000,16000);w=torch.cat([torch.zeros(4000),(w-w.mean())/(w.std()+1e-6),torch.zeros(4000)])
  with torch.no_grad():g=A(w[None]).logits[0].argmax(-1).tolist()
  o=[];q=None
  for i in g:
    if i!=q and D[i][0]!='<':o.append(D[i])
    q=i
  return ' '.join(o)
LET=lambda k:k[:3] in('ah-','al-','ap-','aw-') # لعبة الحروف: الحرف ينقال فصيح (قاف مو گاف)
import numpy as np
REP=lambda k:len(N[k].strip(' .!؟'))<=10 # كلمة قصيرة: تنقال ٣ مرات وناخذ الأوضح
def txt(k):
  if not REP(k):return say(N[k])
  w=say(N[k].strip(' .!؟'));return f'{w}. {w}. {w}.'
def cuts(w):
  n=240;e=np.array([np.sqrt((w[i:i+n]**2).mean()) for i in range(0,len(w)-n,n)])
  if not len(e):return []
  for g,th in ((9,.05),(6,.08),(4,.12)):
    v=e>max(.004,e.max()*th);o=[];a=None;q=0
    for i,x in enumerate(v):
      if x:
        if a is None:a=i
        q=i
      elif a is not None and i-q>g:o.append((a,q));a=None
    if a is not None:o.append((a,q))
    if len(o)>=3:break
  return [w[max(0,(a-min(5,g//2))*n):(b+min(9,g))*n].copy() for a,b in o if 14<b-a<110]
OK=float(os.environ.get('OK','.8'));B=int(os.environ.get('B','8'));T0=time.time();lim=float(os.environ.get('LIM','1e9'))
for n,(seed,speed) in enumerate([(7,1.),(11,.95),(23,1.),(41,.9),(5,.95)]):
  todo=[k for k in ks if S.get(k,{}).get('n',0)<=n and S.get(k,{}).get('s',0)<OK]
  for i in range(0,len(todo),B):
    if time.time()-T0>lim:sys.exit(print('PAUSE'))
    g=todo[i:i+B];t=time.time();torch.manual_seed(seed)
    for k,w in zip(g,m.generate(text=[txt(k) for k in g],language=['Standard Arabic' if LET(k) else 'Gulf Arabic' for k in g],voice_clone_prompt=p,num_step=20,speed=[speed*.8 if REP(k) else speed for k in g])):
      e=S.setdefault(k,{'s':-1});e['n']=n+1
      for x in (cuts(w) if REP(k) else [w]):
        h=ph(x);s,a,b=sim(N[k],h);s-=.3*(LET(k) and 'ق' in N[k] and 'q' not in h)
        if h and s>e['s']:sf.write(out+k+'.wav',x,24000);e.update(s=s,ph=h,want=a,got=b)
    json.dump(S,open(J+'.t','w'),ensure_ascii=False);os.rename(J+'.t',J);print('DONE',n,i+len(g),'/',len(todo),round(time.time()-t),flush=True)
print('END',sum(e['s']<OK for e in S.values()),'under',OK)

# يقص السكتات ويوحد العلو ويحول لـmp3 داخل اللعبة: python put.py <wav dir> <out dir> [keys]
import sys,os,subprocess as P
from concurrent.futures import ThreadPoolExecutor
D,O=sys.argv[1:3];ks=sys.argv[3].split(',') if len(sys.argv)>3 else [f[:-4] for f in os.listdir(D) if f.endswith('.wav')]
AF="silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,{}aresample=44100"
def one(k):
  f=f'{D}/{k}.wav';r=P.run(['ffmpeg','-hide_banner','-i',f,'-af','volumedetect','-f','null','-'],capture_output=True,text=True).stderr
  g=lambda n:float(r.split(n+'_volume: ')[1].split(' ')[0]);v=min(-18.5-g('mean'),-1-g('max')+4)
  P.run(['ffmpeg','-v','error','-y','-i',f,'-af',AF.format(f'volume={v:.1f}dB,alimiter=limit=0.89:level=0,'),'-map_metadata','-1','-metadata','title=صوت الرفيق مولّد بالذكاء الاصطناعي','-metadata','comment=AI-generated guide audio • OmniVoice','-ac','1','-ar','44100','-b:a','64k',f'{O}/{k}.mp3'],check=True)
with ThreadPoolExecutor(3) as e:list(e.map(one,ks))
print(len(ks),'ok')

# درجة النطق: هيكل الحروف المتوقع مقابل اللي انسمع (بأداة الأصوات). 1 = مطابق.
import re,difflib
M=dict(zip('بتثجحخدذرزسشصضطظعغفقكلمنهويءأإآئؤىةپچگ',['b','t','θ','j','h','x','d','ð','r','z','s','ʃ','s','d','t','ð','','x','f','k','k','l','m','n','h','w','y','','','','','','','','','b','ʃ','k']))
IP={'dʒ':'j','ʤ':'j','ɡ':'k','g':'k','q':'k','k':'k','χ':'x','ɣ':'x','x':'x','ʁ':'x','ħ':'h','h':'h','ʕ':'','ʔ':'','ɹ':'r','ɾ':'r','r':'r','ʒ':'j','j':'y','w':'w','v':'f','p':'b','ɔɪ':'wy','aɪ':'y','eɪ':'y','aʊ':'w','tʃ':'ʃ','ʃ':'ʃ','θ':'θ','ð':'ð','n':'n','ŋ':'n','ɲ':'n','m':'m','l':'l','b':'b','t':'t','d':'d','s':'s','z':'z','f':'f'}
SUN='تثدذرزسشصضطظلن'
def want(x):
  x=re.sub('[\u064b-\u0650\u0652\u0670]','',x);x=re.sub(r'(?<![\u0621-\u0652])(و|ف|ب|ل)?ا?ل(?=['+SUN+r'][\u0621-\u0652]{2})',lambda m:(m.group(1) or ''),x)
  o='';ws=re.findall('[\u0621-\u0652\u067e\u0686\u06af]+',x)
  for w in ws:
    for i,c in enumerate(w):
      if c=='\u0651' and o:continue
      if c in 'وي' and 0<i and (i==len(w)-1 or w[i-1] not in 'اآو' ):continue # حرف مد
      if c=='ه' and i==len(w)-1:continue
      o+=M.get(c,'')
  return re.sub(r'(.)\1+',r'\1',o)
def got(ph):
  o=''
  for t in ph.split():
    t=t.replace('ː','').replace('ʲ','').replace('ʰ','');o+=IP.get(t,'')
  return re.sub(r'(.)\1+',r'\1',o)
def sim(text,ph):
  a,b=want(text),got(ph);return round(difflib.SequenceMatcher(None,a,b,autojunk=False).ratio(),2),a,b
if __name__=='__main__':
  for t,p in [('شوف اسلآيم كبير!','ʃ uː f ʔ a s l aː j m k b iː r'),('يلا نلعب مع بعض!','j a d a d n a b a b a'),('العملاق يبي اسلآيم كبير!','ʔ a l ʔ a m l aː ɡ a b a s l aː i m k b iː ɹ'),('كفو عليك! فِزْت!','k a f ʔ a n a k f s t'),('هلا والله!','f a t w a n l aː')]:print(t,sim(t,p))

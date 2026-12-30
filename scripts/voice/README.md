# صوت الرفيق

كل كلام الرفيق مقاطع جاهزة بـ`guide/` و`guide/say/`. اللعبة ما تولّد صوت وقت اللعب، والبناء ما يحتاج هالمجلد.

الصوت مولّد بالكامل بالذكاء الاصطناعي بنموذج [OmniVoice](https://github.com/k2-fsa/OmniVoice). `ref.flac` صوت مرجعي مولّد هو بعد (مو صوت إنسان)، ومنه تطلع كل الجمل بنفس الصوت.

| الملف | شنو فيه |
|---|---|
| `say.json` | جمل `guide/say/` |
| `guide.json` | جمل `guide/` |
| `lex.json` | كلمات تنكتب للنموذج بشكل ثاني عشان ينطقها صح (مثل سلايم) |
| `record.py` | يسجل، ويقيس النطق، ويعيد الضعيف لين ٥ مرات |
| `put.py` | يقص السكتات ويوحد العلو ويحول لـmp3 |

جملة يديدة: زيدها بـ`say.json`، وبعدها:

```sh
python record.py <مجلد النماذج> <مجلد wav> key1,key2
python put.py <مجلد wav> ../../guide/say key1,key2
```

مجلد النماذج فيه `OmniVoice/` (الكود)، و`omni/` (أوزان k2-fsa/OmniVoice)، و`ph/` (facebook/wav2vec2-lv-60-espeak-cv-ft لقياس النطق). يشتغل على المعالج بدون كرت شاشة، تقريباً ٨ ثواني للجملة. إذا المعالج ما يدعم bf16 (شوف `/proc/cpuinfo`) شغّله بـ`DT=float32 B=5`، وياخذ تقريباً دقيقة للجملة.

كل الجمل تنقال بالخليجي (ق تنقال گ)، إلا مفاتيح لعبة الحروف `ah-` و`al-` و`ap-` و`aw-` تنقال بالفصيح.

## التراخيص

- كود OmniVoice: Apache-2.0. الأوزان: CC-BY-NC-4.0، يعني **لاستخدام غير تجاري بس**. إذا اللعبة صارت تاخذ فلوس حقيقية، لازم يتغير الصوت أو تنوخذ رخصة.
- مرمّز الصوت داخل النموذج: Built with Higgs Materials licensed from Boson AI USA, Inc., Copyright Boson AI USA, Inc., All Rights Reserved and Meta Llama 3 licensed under the Meta Llama 3 Community License, Copyright Meta Platforms, Inc., All Rights Reserved.

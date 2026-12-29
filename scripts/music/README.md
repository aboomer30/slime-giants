# الموسيقى الخلفية

الألحان والتوزيع من عندنا، مكتوبة بـ`kashta.py` (الكشتة) و`games.py` (ست مقطوعات للألعاب الثانية)، والآلة المشتركة بينهم `loop.py`. أصوات الآلات من **FluidR3 GM** لـFrank Wen (رخصة MIT).

تعيد الملفات: `apt-get install fluidsynth fluid-soundfont-gm ffmpeg` و numpy، ثم `python3 scripts/music/kashta.py play/music`.
إذا تغير طول مقطوعة، غيّر رقمها بـ`play/music.mjs`.
والست مقطوعات: `python3 scripts/music/games.py <مجلد>`. ما تنركب باللعبة إلا بعد ما يسمعها المالك ويوافق.

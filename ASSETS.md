# دليل تجهيز صور وفيديوهات موقع البيتزا

## الخطة

القصة مقسومة لـ **3 أقسام**. كل قسم إلو خلفية بلون ثابت، والانتقال بين الألوان منعمله بالـ CSS مو بالفيديو (هيك أضمن وأنظف):

| القسم | الخلفية | المحتوى |
|---|---|---|
| `1-vine` | خوخي | غصن البندورة، والبندورة بتوقع |
| `2-kitchen` | كريمي | الصلصة ← الموزاريلا والريحان ← الفرن |
| `3-hero` | أخضر غامق | صورة ثابتة للبيتزا الجاهزة |

منولّد **7 لقطات ثابتة** (K1 لـ K7) و**4 فيديوهات** بتربط بينها:

```
1-vine:     K1 ──V1──▶ K2
2-kitchen:  K3 ──V2──▶ K4 ──V3──▶ K5 ──V4──▶ K6
3-hero:     K7  (صورة ثابتة)
```

كل فيديو منولّده بأداة image-to-video بتدعم **إطار أول + إطار أخير** (start frame / end frame)، متل Kling أو Luma أو Runway: الإطار الأول هو اللقطة يلي قبله، والأخير هو اللقطة يلي بعده.

## القواعد الذهبية

1. **الكاميرا ثابتة تماماً** بكل الفيديوهات. أي حركة كاميرا بتخرّب الإحساس بالسكرول.
2. **لا نصوص بالصور**. العناوين منكتبها بالـ HTML، فاترك مكانها فاضي.
3. **نفس الزاوية والإضاءة والصحن** بكل لقطات المطبخ. ولّد K4 بتعديل K3 (image edit / reference)، وK5 من K4، وهيك. أدوات التعديل متل Nano Banana أو GPT Image بتحافظ على الشكل أحسن من التوليد من الصفر.
4. **المقاس 16:9** وبدقة 1080p على الأقل. وخلّي العنصر الأساسي بالنص قدر الإمكان، لأنه على الموبايل منقصّ الوسط.
5. **لون الخلفية**: الذكاء الاصطناعي ما بيلتزم بالـ hex بدقة. بعد التوليد خود اللون الحقيقي من الصورة بأداة القطّارة (eyedropper) وابعتلي ياه، لنحطه بالـ CSS ويطلع الانتقال بدون حدود.
6. إذا الأداة غيّرت الشكل شوي بآخر الفيديو، استعمل **آخر فريم من الفيديو** كإطار أول للفيديو يلي بعده بدل اللقطة الأصلية.

## ذيل الستايل (حطّه بآخر كل prompt صورة)

```
editorial food photography, ultra-realistic, soft diffused studio light from the upper left, gentle soft shadows, shallow depth of field, clean minimalist composition, generous negative space, 50mm lens, 16:9, no text, no logos, no people, no hands
```

## Prompts الصور

### K1: غصن البندورة (hero، خوخي)

```
A fresh tomato vine with serrated green leaves and small yellow flowers growing up from the bottom right of the frame, a single ripe glossy red tomato hanging from the vine, a few loose basil leaves floating in the air, solid flat soft peach background (#F6D9C9), the left half of the frame completely empty. [STYLE]
```

### K2: البندورة عم توقع (خوخي، عدّلها من K1)

```
The same tomato vine at the right edge of the frame, now without the tomato; the ripe red tomato is falling through the air near the bottom center of the frame with slight motion blur, three basil leaves tumbling around it, solid flat soft peach background (#F6D9C9), left half of the frame empty. [STYLE]
```

### K3: بداية المطبخ (كريمي)

```
A ripe red tomato suspended in mid-air in the upper middle of the frame, directly above a round raw pizza dough resting on a white ceramic plate at the bottom center, camera at a 35-degree high angle, solid flat warm cream background (#F8F1E7), the top fifth of the frame empty. [STYLE]
```

### K4: الصلصة مفرودة (عدّلها من K3)

```
The same white plate and raw pizza dough, now evenly covered with rich glossy tomato sauce spread in a spiral up to 1 cm from the edge, a few small sauce droplets on the plate, no tomato in the air, same camera angle, same solid cream background (#F8F1E7), top third empty. [STYLE]
```

### K5: الموزاريلا والريحان (عدّلها من K4)

```
The same sauced raw pizza on the same white plate, now topped with torn pieces of fresh mozzarella and whole fresh basil leaves, uncooked, same camera angle, same solid cream background (#F8F1E7), top third empty. [STYLE]
```

### K6: الفرن

```
A dark forest-green tiled arched wood-fired pizza oven (#1F4A3A) seen from the front and centered, glowing embers inside, a freshly baked Neapolitan margherita pizza with a blistered leopard-spotted crust and melted mozzarella resting on a wooden pizza peel at the oven mouth, the peel handle pointing toward the camera, warm cream wall around the oven (#F8F1E7), top third empty. [STYLE]
```

### K7: البيتزا الجاهزة (أخضر، صورة ثابتة)

```
A freshly baked Neapolitan margherita pizza with a leopard-spotted crust, melted mozzarella and fresh basil on a round walnut serving board with a handle extending to the right, 3/4 high-angle view, centered in the lower two thirds of the frame, solid flat deep forest-green background (#1F4A3A), soft shadow under the board, top third empty. [STYLE]
```

## Prompts الفيديو

حطّ هالذيل بآخر كل prompt فيديو:

```
static locked-off camera, no camera movement, no zoom, no pan, no cuts, the background stays one flat solid color, realistic physics, slow-motion feel, 5 seconds
```

وإذا الأداة بتقبل negative prompt:

```
camera movement, zoom, pan, shaky camera, text, watermark, logo, hands, people, background color change, flicker, morphing plate, duplicate pizza, cartoon, 3d render, oversaturated
```

| الفيديو | البداية ← النهاية | الملف |
|---|---|---|
| V1 | K1 ← K2 | `assets/clips/1-vine/01.mp4` |
| V2 | K3 ← K4 | `assets/clips/2-kitchen/01.mp4` |
| V3 | K4 ← K5 | `assets/clips/2-kitchen/02.mp4` |
| V4 | K5 ← K6 | `assets/clips/2-kitchen/03.mp4` |

### V1: البندورة بتوقع

```
The ripe tomato detaches from the vine and falls straight down, the vine sways gently from the release, basil leaves drift and tumble slowly through the air. [MOTION]
```

### V2: انفجار الصلصة

```
The tomato drops onto the pizza dough and bursts into a thick splash of glossy tomato sauce, droplets fly up and fall back down, then the sauce swirls outward and spreads evenly over the dough in a spiral. [MOTION]
```

### V3: الموزاريلا والريحان بيوقعوا

```
Torn pieces of fresh mozzarella and basil leaves fall from above one by one and land softly on the sauced pizza with small bounces, nothing else moves. [MOTION]
```

### V4: الفرن (أصعب لقطة)

```
A dark green tiled arched pizza oven rises up from below and surrounds the pizza, the pizza slides on a wooden peel into the glowing oven mouth, the cheese melts and bubbles and the crust puffs and blisters as it bakes, ending as a fully baked pizza on the peel at the oven mouth. [MOTION]
```

> إذا ما زبطت V4 بعد كم محاولة، قسّمها لفيديوهين: ولّد لقطة وسطية **K5b** (البيتزا النية على لوح الخشب عند باب الفرن)، وبعدين اعمل K5 ← K5b وK5b ← K6، وسمّيهم `03.mp4` و`04.mp4`.

### نسخة الموبايل (اختياري بس أحسن)

قصّ الوسط بيقطع غصن البندورة بـ K1 لأنه عالجنب. إذا بدك نتيجة نظيفة على الموبايل، ولّد نفس اللقطات والفيديوهات بمقاس **9:16** مع العنصر بالنص، وحطّها بـ `assets/clips/<القسم>/mobile/` بنفس الأسماء. إذا ما في مجلد `mobile`، السكربت بيقصّ الوسط لحاله.

## ترتيب الملفات

```
pizza/
  assets/
    stills/        K1.png … K7.png (الأصلية، للأرشيف)
    clips/
      1-vine/01.mp4
      2-kitchen/01.mp4 02.mp4 03.mp4
      2-kitchen/mobile/…   (اختياري)
  public/
    frames/        ← السكربت بيعبّيها
    images/        ← صورة K7
  scripts/make-frames.ps1
```

## تقطيع الفيديو لفريمات

### 1. تنزيل ffmpeg (مرة وحدة)

```bash
winget install --id Gyan.FFmpeg -e
```

بعدها سكّر الـ terminal وافتحه من جديد.

### 2. تشغيل السكربت (من مجلد pizza)

```bash
powershell -ExecutionPolicy Bypass -File scripts/make-frames.ps1
```

السكربت بيعمل التالي:
- بيلزق فيديوهات كل قسم ورا بعض بالترتيب حسب الاسم.
- بيقطّعها لصور WebP: للكمبيوتر بعرض 1600px، وللموبايل بعرض 720px.
- بيكتب `public/frames/manifest.json` فيه عدد الفريمات، والموقع بيقرأه.
- بيطبع عدد الفريمات وحجمها لكل قسم.

وبيترك نسخة من الفيديو الملزوق بمجلد `%TEMP%\pizza-frames`، فيك تتفرّج عليها لتتأكد إنه الانتقالات ناعمة.

### 3. ضبط الحجم

الهدف إنه مجموع فريمات الكمبيوتر يضل **تحت 15 ميغا تقريباً**. إذا طلع أكبر، خفّف عدد الفريمات بالثانية أو الجودة:

```bash
powershell -ExecutionPolicy Bypass -File scripts/make-frames.ps1 -Fps 8 -Quality 62
```

| Fps | فريمات لـ 20 ثانية | حجم تقريبي (كمبيوتر) |
|---|---|---|
| 8 | 160 | ~10 MB |
| 10 (الافتراضي) | 200 | ~13 MB |
| 12 | 240 | ~16 MB |

> الأحجام تقديرية، والرقم الحقيقي بيطبعه السكربت.

### 4. صورة K7

```bash
ffmpeg -i assets/stills/K7.png -vf scale=1600:-2 -quality 80 public/images/pizza-hero.webp
```

### بدون السكربت (يدوياً)

```bash
ffmpeg -i assets/clips/2-kitchen/01.mp4 -vf "fps=10,scale=1600:-2" -c:v libwebp -quality 70 public/frames/2-kitchen/desktop/%04d.webp
```

بس لازم يكون المجلد موجود قبل ما تشغّل الأمر.

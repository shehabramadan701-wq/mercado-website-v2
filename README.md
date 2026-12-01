# ميركادو (Mercado) — الموقع، نسخة «تشريح البراند» (3D)

> فكرة جديدة مأخوذة من 3 مراجع (موقع شركة إنشاءات، موقع لوجستيك سينمائي، وموقع منتج "تشريح"):
> الصفحة بتبدأ بقصة 3D حقيقية (three.js) مربوطة بالـ scroll — اللوجو بيترسم، بيتفك لطبقات، الكاميرا بتعدي من جوه حرف M،
> المطبوعات بتتبني كمخطط (wireframe) وخط طباعة بيحوّلها لحقيقية. مفيش أي حاجة بتتحرك لوحدها في لوب.

## التشغيل

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # نسخة الرفع في فولدر dist
npm run preview    # تجربة نسخة الـ build
```

## التقنيات

| الحاجة | المكتبة |
| --- | --- |
| UI | React 18 + TypeScript + Tailwind CSS |
| State + الداتا | Redux Toolkit + RTK Query |
| الـ 3D | three.js + @react-three/fiber + @react-three/drei |
| الأنيميشن | Framer Motion (الـ scroll والكلام) |
| فيديو الشوريل | نفس المشهد الـ 3D + Playwright + ffmpeg (`scripts/reel`) |
| الأيقونات | lucide-react |

## أقسام الصفحة

1. **Preloader** — عدّاد 000 → 100 والاسم بيترسم، وبيستنى المشهد الـ 3D يجهز
2. **القصة (Story)** — سكشن طويل والشاشة ثابتة جواه، 6 فصول:
   - **الفكرة** — اللوجو الـ 3D بيترسم قدامك (الدايرة بتلف، الـ M بيترسم كأنه قلم، النقطة بتنط)
   - **التشريح** — اللوجو بيتفك لـ 4 طبقات (فكرة / هوية / تصميم / تنفيذ) وعليها لابلز
   - **الرحلة** — الطبقات بتتشقلب وتطير، الكاميرا بتعدي من جوه حرف M، والكلام بيظهر كلمة كلمة
   - **المخطط** — علبة بتطبّق نفسها، كروت بتتشقلب وتتراص، رول أب بيطلع، وشنطة بتنط — كلها خطوط تيل
   - **الطباعة** — خط طباعة بيطلع من تحت لفوق ويحوّل المخطط لمطبوعات حقيقية + خطوات الشغل
   - **الإطلاق** — اللوجو بيرجع يتجمع فوق المطبوعات
3. **الأرقام** — أرقام كبيرة بتعد + أسامي العملاء
4. **الخدمات** — فهرس: كل خدمة سطر بيفتح بالتفاصيل (والفلتر في Redux)
5. **Showreel** — الفيديو بيفتح من إطار صغير لعرض الشاشة
6. **الأعمال** — على الكمبيوتر بتتحرك بالعرض وانت نازل، وعلى الموبايل بتتسحب
7. **الأسعار** — حاسبة أسعار تفاعلية
8. **آراء العملاء** — رأي واحد كبير وبتقلّب بالأسهم
9. **FAQ** — أكورديون
10. **الختام** — اللوجو متعلّق في حبل زي الونش وبينزل في مكانه
11. **Contact** + **Footer**

---

## القصة الـ 3D (src/story)

```
src/story/
├── timeline.ts          # 🎬 مواعيد كل فصل (من 0 لـ 1) — طوّل أو قصّر من هنا
├── content.ts           # ✍️ كل الكلام اللي فوق المشهد
├── Story.tsx            # السكشن الطويل + الشاشة الثابتة + الكلام
├── overlays/            # الكلام لكل فصل + شريط الفصول اللي تحت
└── scene/               # الـ 3D (بيتحمّل lazy بعد ما الصفحة تفتح)
    ├── StoryCanvas.tsx  # الـ Canvas
    ├── Studio.tsx       # الإضاءة، الأرضية اللامعة، شعاع النور، الجزيئات
    ├── Logo3D.tsx       # اللوجو 3D وطبقاته
    ├── PrintKit.tsx     # المطبوعات + خط الطباعة
    ├── textures.ts      # 🖨️ التصميمات اللي على المطبوعات (Canvas) — غيّر الكلام والألوان من هنا
    └── CameraRig.tsx    # 🎥 مسار الكاميرا
```

- الـ scroll بيدّي رقم `progress` من 0 لـ 1، وكل حاجة (الكاميرا، اللوجو، المطبوعات، الكلام) بتقرا منه.
- على الموبايل الكاميرا بترجع لورا والأرضية من غير انعكاس علشان الأداء.
- لو الجهاز مش بيدعم 3D، بيظهر اللوجو عادي والصفحة كلها شغالة.
- المشهد بيوقف رسم أول ما تعدّيه (مش بيستهلك البطارية).

## هيكل الملفات

```
src/
├── app/                 # Redux store + typed hooks
│   ├── store.ts
│   └── hooks.ts         # useAppDispatch / useAppSelector
│
├── api/                 # طبقة الـ API
│   ├── client.ts        # 🔌 USE_MOCK: داتا وهمية ولا سيرفر حقيقي
│   └── landingApi.ts    # RTK Query endpoints (useGetServicesQuery ...)
│
├── data/                # 📝 الداتا الوهمية (Dummy) — عدّل المحتوى من هنا
│   ├── services.ts
│   ├── projects.ts
│   ├── content.ts       # أرقام، خطوات، آراء، عملاء، أسئلة
│   └── quote.ts         # أسعار الحاسبة
│
├── config/              # ⚙️ بيانات ثابتة
│   ├── site.ts          # اسم الشركة، التليفون، النصوص، الناف بار
│   └── categories.ts    # أسماء الفلاتر
│
├── features/            # Redux slices (حالة الواجهة)
│   ├── ui/              # الـ preloader + المشهد جاهز؟ + منيو الموبايل
│   ├── services/        # فلتر الخدمات
│   ├── portfolio/       # فلتر الأعمال + المشروع المفتوح
│   ├── quote/           # اختيارات الحاسبة + calculateQuote (معادلة السعر)
│   └── contact/         # بيانات فورم التواصل
│
├── components/
│   ├── ui/              # قطع بتتكرر: Button, Reveal, SplitText, Counter, Logo ...
│   └── layout/          # Navbar, Footer, Preloader, WhatsAppButton ...
│
├── story/               # 🎬 القصة الـ 3D (شوف فوق)
├── sections/            # كل سكشن في فولدر لوحده (numbers, services, work ...)
├── pages/HomePage.tsx   # ترتيب السكاشن
├── hooks/               # useScrollLock, useMediaQuery, useActiveSection ...
├── lib/                 # motion.ts (إعدادات الحركة), scroll.ts, utils.ts, icons.ts
└── types/               # كل الـ Types في مكان واحد
```

## الداتا ماشية إزاي؟

```
data/*.ts  →  api/client.ts (request)  →  api/landingApi.ts (RTK Query)  →  السكشن
                     ↑
           USE_MOCK = true/false
```

جوه أي سكشن:

```tsx
const { data: services = [], isLoading } = useGetServicesQuery();
```

RTK Query بيتكفّل بالـ loading والكاش، ولو الداتا لسه موصلتش بيظهر Skeleton.

### Redux بيتحكم في إيه؟

| Slice | بيشيل إيه | مين بيستخدمه |
| --- | --- | --- |
| `ui` | الـ Preloader خلص؟ المشهد الـ 3D جاهز؟ المنيو مفتوح؟ | Story, Preloader, Navbar, scroll lock |
| `services` | الفلتر المختار | Services |
| `portfolio` | الفلتر + المشروع المفتوح | Work, ProjectModal |
| `quote` | المنتج، الكمية، الإضافات | Pricing |
| `contact` | بيانات الفورم | ContactForm — والحاسبة والـ Modal بيملوه |

الحاجات اللي محدش تاني محتاجها (زي السلايدر والأكورديون) فضلت `useState` عادي جوه الكومبوننت.

---

## أعدّل إزاي؟

| عايز تغيّر | روح على |
| --- | --- |
| اسم الشركة / التليفون / واتساب | `src/config/site.ts` |
| كلام القصة الـ 3D (الـ Hero والفصول) | `src/story/content.ts` |
| طول كل فصل في القصة | `src/story/timeline.ts` |
| مسار الكاميرا | `src/story/scene/CameraRig.tsx` |
| التصميم المطبوع على العلبة/الكروت/الرول أب/الشنطة | `src/story/scene/textures.ts` |
| الخدمات / الأعمال / الآراء / الأسئلة | `src/data/` |
| الأسعار والخصومات | `src/data/quote.ts` |
| معادلة حساب السعر | `src/features/quote/calculateQuote.ts` |
| ألوان البراند | `tailwind.config.js` → `colors.brand` |
| ألوان الخلفية والكلام | `src/index.css` → `:root` |
| الخطوط | `index.html` (Google Fonts) + `tailwind.config.js` → `fontFamily` |
| سرعة ونعومة الحركة | `src/lib/motion.ts` |
| ترتيب السكاشن / شيل سكشن | `src/pages/HomePage.tsx` |
| أيقونة جديدة | ضيفها في `src/lib/icons.ts` واستخدم اسمها في الداتا |
| الفيديو | عدّل `scripts/reel/reel.tsx` وشغّل `node scripts/reel/render.cjs` |

**أغلفة الأعمال:** مرسومة بـ CSS (موك أب) بألوان كل مشروع — في `ProjectCover.tsx`.
لو عندك صور حقيقية للشغل، حط `<img>` مكان `<Mockup />`.

**كلمة ملوّنة في كلام القصة:** حطها بين نجمتين في `src/story/content.ts` — مثال: `*طبقة*`.

## فيديو الشوريل

الفيديو (`public/video/mercado-reel.mp4`، 20 ثانية، 1920×1080) متصوّر من **نفس المشهد الـ 3D** بتاع الموقع،
مع كلام سينمائي وكارت في الآخر (اللوجو + التليفون + الموقع). الصفحة في `scripts/reel/reel.tsx`.

```bash
npm run dev    # وافتح /scripts/reel/reel.html?t=5 علشان تشوف الثانية 5
node scripts/reel/render.cjs   # بيطلّع الفيديو + صورة الغلاف (محتاج Playwright و ffmpeg)
```

## ربط API حقيقي

1. في `src/api/client.ts` خلي `USE_MOCK = false`
2. انسخ `.env.example` لـ `.env` وحط عنوان السيرفر في `VITE_API_URL`
3. السيرفر لازم يرجّع نفس شكل الداتا اللي في `src/types/index.ts`:

| Method | Path | بيرجّع |
| --- | --- | --- |
| GET | `/services` | `Service[]` |
| GET | `/projects` | `Project[]` |
| GET | `/stats` | `Stat[]` |
| GET | `/process` | `ProcessStep[]` |
| GET | `/testimonials` | `Testimonial[]` |
| GET | `/clients` | `Client[]` |
| GET | `/faqs` | `Faq[]` |
| GET | `/quote-catalog` | `QuoteCatalog` |
| POST | `/contact` | `{ ok: boolean }` |

## الرفع

### GitHub Pages (شغال أوتوماتيك)

أي push على `main` بيبني الموقع وينشره لوحده
(`.github/workflows/pages.yml`)، على:

**https://shehabramadan701-wq.github.io/mercado-website-v2/**

تتابع النشر من تاب **Actions** في الريبو.

### Vercel / Netlify

- **Build command:** `npm run build`
- **Output directory:** `dist`

## الأداء وسهولة الاستخدام

- الحركة بتحترم إعداد **تقليل الحركة** (`prefers-reduced-motion`) عند المستخدم.
- الـ scroll طبيعي بتاع المتصفح (من غير مكتبات)، والـ 3D بيمشي وراه بنعومة خفيفة.
- الأزرار عليها `aria-label` والـ Modal بيتقفل بـ `Esc`.

# ميركادو (Mercado) — الموقع، النسخة الفخمة (3D)

> اتجاه «الطباعة بتتحرك»: خلفية غامقة فخمة، وكل حاجة بتتشقلب في 3D — مربوطة بالـ scroll مش بتتحرك لوحدها.
> الأشكال التانية (فاتح/وردي) لسه موجودة في الكود: خلي `showThemeSwitcher: true` في `src/config/site.ts` لو حبيت ترجّع زرار الاختيار.

## التشغيل

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # نسخة الرفع في فولدر dist
npm run preview    # تجربة نسخة الـ build
```

---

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
| الأنيميشن | Framer Motion |
| فيديو الشوريل | GSAP + Playwright + ffmpeg (`scripts/reel`) |
| الأيقونات | lucide-react |

## أقسام الصفحة

1. **Preloader** — دايرة اللوجو بتقع وهي بتلف زي العملة، M بيترسم، MERCADO بتترسم، والشاشة بتتقلب لفوق زي صفحة
2. **Hero** — العنوان فيه لوح مطار بيقلب الكلمة (حملة/هوية/إعلان/براند)، والمطبوعات (كارت/بوستر/موبايل/علبة) بتتقلب واحدة واحدة مع الـ scroll وتوري الخدمات على ضهرها
3. **العملاء** — شريط لوجوهات
4. **Showreel** — الفيديو بيتقلب من وضع نايم لواقف وانت داخل عليه
5. **About** — النص بيتلوّن كلمة كلمة + أرقام بتعد
6. **Services** — كروت 3D بتتقلب (hover على الكمبيوتر / لمس على الموبايل)
7. **Work** — عجلة 3D للأعمال بتتسحب وبتقف على مشروع
8. **Process** — مكنة طباعة: الورقة بتطلع من السلندرات وبتتطبع طبقة طبقة مع كل خطوة
9. **Pricing** — حاسبة أسعار تفاعلية
10. **Testimonials** — كل الآراء ظاهرة في أعمدة
11. **FAQ** — أكورديون
12. **Contact** — فورم بـ validation
13. **Footer** — MERCADO كبيرة بتترسم

السكاشن اللي ملفوفة بـ `Tilt` في `src/pages/HomePage.tsx` بتدخل مايلة في 3D وتتعدل وانت نازل.
مكوّنات الحركة الجديدة في `src/components/motion/` (FlipWord = لوح المطار، Tilt).

---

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
│   ├── ui/              # الـ preloader + منيو الموبايل
│   ├── services/        # فلتر الخدمات
│   ├── portfolio/       # فلتر الأعمال + المشروع المفتوح
│   ├── quote/           # اختيارات الحاسبة + calculateQuote (معادلة السعر)
│   └── contact/         # بيانات فورم التواصل
│
├── components/
│   ├── ui/              # قطع بتتكرر: Button, Reveal, SplitText, Marquee, Counter ...
│   └── layout/          # Navbar, Footer, Preloader, ThemeSwitcher ...
│
├── sections/            # كل سكشن في فولدر لوحده (hero, showreel, services ...)
├── pages/HomePage.tsx   # ترتيب السكاشن
├── hooks/               # useTheme, useScrollLock, useActiveSection ...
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
| `ui` | الـ Preloader خلص؟ المنيو مفتوح؟ الشكل المختار (فاتح/غامق/وردي) | Hero, Navbar, ThemeSwitcher, scroll lock |
| `services` | الفلتر المختار | Services |
| `portfolio` | الفلتر + المشروع المفتوح | Work, ProjectModal |
| `quote` | المنتج، الكمية، الإضافات | Pricing |
| `contact` | بيانات الفورم | ContactForm — والحاسبة والـ Modal بيملوه |

الحاجات اللي محدش تاني محتاجها (زي السلايدر والأكورديون) فضلت `useState` عادي جوه الكومبوننت.

---

## أعدّل إزاي؟

| عايز تغيّر | روح على |
| --- | --- |
| اسم الشركة / التليفون / واتساب / نصوص الـ Hero | `src/config/site.ts` |
| الخدمات / الأعمال / الآراء / الأسئلة | `src/data/` |
| الأسعار والخصومات | `src/data/quote.ts` |
| معادلة حساب السعر | `src/features/quote/calculateQuote.ts` |
| ألوان البراند | `tailwind.config.js` → `colors.brand` |
| ألوان كل شكل (فاتح/غامق/وردي) | `src/index.css` → `[data-theme=...]` |
| الخطوط | `index.html` (Google Fonts) + `tailwind.config.js` → `fontFamily` |
| سرعة ونعومة الحركة | `src/lib/motion.ts` |
| ترتيب السكاشن / شيل سكشن | `src/pages/HomePage.tsx` |
| أيقونة جديدة | ضيفها في `src/lib/icons.ts` واستخدم اسمها في الداتا |
| الفيديو | عدّل `scripts/reel/reel.html` وشغّل `node scripts/reel/render.cjs` |

**أغلفة الأعمال:** مرسومة بـ CSS (موك أب) بألوان كل مشروع — في `ProjectCover.tsx`.
لو عندك صور حقيقية للشغل، حط `<img>` مكان `<Mockup />`.

**كلمة ملوّنة في سكشن "مين إحنا":** حطها بين نجمتين في `site.about` — مثال: `*إبداعي*`.

## فيديو الشوريل

الفيديو (`public/video/mercado-reel.mp4`، 20 ثانية) معمول كود: موشن جرافيك 3D بـ HTML + GSAP في `scripts/reel/reel.html` (عملة بتلف، لوح مطار، مطبوعات بتتشقلب، بروشور بيتفتح، كارت بيتقلب).
تقدر تفتح الملف ده في المتصفح وتتفرج عليه شغال، ولما تعدّل فيه طلّع الفيديو من جديد:

```bash
node scripts/reel/render.cjs   # محتاج Playwright و ffmpeg
```

بيطلع فيديو 1920×1080 + صورة غلاف. ولو عندك فيديو تاني جاهز، حطه بنفس الاسم في `public/video`.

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
- الـ cursor المخصص بيشتغل على الكمبيوتر بس، والموبايل بياخد الـ scroll الطبيعي.
- الأزرار عليها `aria-label` والـ Modal بيتقفل بـ `Esc`.

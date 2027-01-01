<picture>
  <source media="(prefers-color-scheme: dark)" srcset="press/night.svg">
  <img src="press/day.svg" width="100%" alt="Warqa · تجهيز المستمسكات للطباعة">
</picture>

<p dir="rtl"><strong>قصّ صور المستمسكات ورتّبها على ورقة واحدة بالحجم الفعلي.</strong></p>

Crop documents locally, arrange them on A4 and print or export to Word.

<p align="center">
  <a href="https://saif97o.github.io/warqa/"><img src="press/action.svg" width="360" alt="رتّب المستمسكات · Arrange documents"></a>
</p>

<p align="center"><code>TypeScript · A4 · DOCX</code></p>

![Warqa · معاينة الواجهة](https://raw.githubusercontent.com/Saif97o/Saif-Studio-Hub/main/public/images/warqa.webp)

## خطوات العمل

1. اختر إدخال الوجه ثم الظهر أو الوجوه فقط قبل إضافة الصور. الملفات تقترن بترتيب الإدخال، دون تعرّف على هوية الأشخاص.
2. اختر صورة واحدة لكل جهة على سطح متباين. يفحص الكشف التلقائي الحواف الأربع عند عدة مستويات تباين. إذا لم يجد إطاراً مناسباً يعرض الصورة كاملة بعلامة «راجع القص». يضبط التوضيح السطوع والتباين والحدة. افتح المصغرة وقارن المعاينة مع التحسين وبدونه. الكشف هندسي ولا يحدّد نوع الوثيقة أو أصالتها. راجع الزوايا دائماً. اضغط على الصورة ثم اسحب المقابض أو استخدم الأسهم واضغط تطبيق.
3. عدّل الترتيب، واستبدل الصور عند الحاجة. يعالج التطبيق كل الصور بمقاس واحد ويملأ أبعاد المستطيل. افصل المستمسكات ذات الأبعاد المختلفة إلى دفعات. الأسماء محلية للتنظيم فقط.
4. اختر طباعة مباشرة أو Ctrl+P لجميع الأوراق، أو اطبع الورقة المعروضة وحدها. اختر الطابعة من مربع الطباعة أو احفظ PDF. عيّن A4 عمودياً، مقياس 100%، بلا هوامش إضافية أو رؤوس وتذييلات. قِس أول نسخة بمسطرة. إعداد عدد النسخ يكرّر الصور داخل الورقة، وتكرار النسخ في برنامج الطابعة يكرّر الورقة بأكملها.
5. يُصدر Word صور JPEG مستقلة بإحداثيات مطلقة. قد تختلف النتيجة بين العارضات. استخدم الطباعة المباشرة إذا تغيّر التخطيط في عارض المستندات.

## Prepare a sheet

Choose the order of the sides before importing photos. Check each crop, confirm dimensions on A4 and print at actual size. Export before refreshing.

## التشغيل السريع

استخدم إصدار Node.js 24 مع npm. نفّذ الأوامر التالية من جذر المشروع.

```sh
npm ci
npm run dev
```

افتح العنوان المحلي الذي يعرضه Vite. لإنتاج ملف واحد يعمل دون خادم، نفّذ `npm run portable` وافتح `portable/Warqa-Studio.html` في المتصفح. يتضمن الملف الخطوط والأيقونات والمحرّر. تحتاج النسخة العادية إلى خادم HTTP لتحميل وحدات JavaScript.

## النشر على GitHub Pages

أنشئ مستودعاً فارغاً باسم `warqa` على حسابك. لا تضف README عند إنشاء المستودع. المثال أدناه لحساب Saif97o. غيّر عنوان المستودع إذا استخدمت اسماً أو حساباً آخر. تأكد من تضمين المجلد المخفي `.github`.

```sh
git init -b main
git add .
git commit -m "Launch Warqa Print Studio"
git remote add origin https://github.com/Saif97o/warqa.git
git push -u origin main
```

في Settings → Pages اختر GitHub Actions تحت Source. إذا لم تنجح المحاولة الأولى قبل التفعيل، افتح Actions → Publish Warqa → Run workflow واختر main. افتح الرابط الذي يعرضه إجراء النشر بعد نجاحه. يتطلب النشر صلاحيات Pages وActions في حسابك. لا توجد حاجة لمفاتيح API أو خادم خلفي.

يُحسب مسار الملفات تلقائياً من اسم المستودع في GitHub Actions، ويُستخدم الجذر لمستودع المستخدم المنتهي بـ .github.io. لا توجد مسارات داخلية تتطلب إعادة توجيه. عند استخدام نطاق مخصّص، عدّل base ووسوم المشاركة في vite.config.ts وindex.html. لا ترفع مستمسكات حقيقية أو مجلد التنزيلات إلى المستودع.

## Development and releases

Use Node 24. Install with `npm ci`. Run `npm run dev` to start Vite. The app is a single static workspace. Local projects use relative asset paths. GitHub Actions sets the repository base automatically. Enable **Settings → Pages → GitHub Actions** before deploying. Push the source including the hidden workflow directory to main. The workflow runs the tests, type check and build, then publishes only dist.

| Command | Purpose |
| --- | --- |
| npm run check | Strict TypeScript checks for application code and declarations |
| npm test | Node tests for sheet boundaries, page breaks and side placement |
| npm run build | Type check and build the static site in dist |
| npm run preview | Serve the production build locally |
| npm run portable | Generate the self-contained offline edition |

After editing, inspect the preview and test a sample print, then publish the changes.

```sh
npm test
npm run build
git add .
git commit -m "Update print studio"
git push origin main
```

## Architecture and privacy

- React components live in src. The editor and DOCX writer load on demand in the web build. The portable build embeds them.
- layout.ts works in millimetres. image.js and word.js are browser-side processing modules with TypeScript declarations. The Word writer packages the images without uploading them.
- JPG, PNG and WebP up to 30 MiB each. The longest edge is capped at 2400 px. The editor uses JPEG for intermediate storage. Large batches may exhaust memory on mobile. Use smaller batches if needed.
- Only theme and language go to local storage. Refreshing discards the active session. Downloads and printer spool files remain under device control. The site host receives normal requests for site assets. Do not add analytics or external image services without reviewing privacy.
- Fonts and third-party notices are in [THIRD-PARTY.txt](public/THIRD-PARTY.txt).

© 2026 Saif Salah Saeed Al-Nuaimi

---

<p align="center"><sub>Designed &amp; Developed by Saif S. Seead &nbsp; · &nbsp; GitHub: @saifiv</sub></p>

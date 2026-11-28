# إعداد Firebase للموقع (الخطة المجانية Spark فقط)

المشروع: `thabit-portfolio` . الخدمات المستخدمة: Authentication (Google) + Realtime Database + App Check. لا Storage ولا Functions ولا Billing.

## 1) قواعد الأمان
Realtime Database > Rules > الصق محتوى `database/database.rules.json` > Publish.
اختُبرت القواعد على Firebase Emulator (39 فحصاً ناجحاً: لا يستطيع المستخدم تعديل التطبيقات أو إعدادات الموقع أو منح نفسه Admin أو تعديل تقييم غيره أو كتابة رد إداري).

## 2) استيراد البيانات الأولية
Realtime Database > Data > القائمة (⋮) > Import JSON > اختر `database/seed.json`.
هذا ينقل محتوى الموقع الحالي (التواصل، المهارات، الأسئلة، المقالات، التطبيقات الخمسة...) إلى القاعدة. قبل الاستيراد يعمل الموقع من الملفات المحلية `data/*.json`. بعد الاستيراد (يوجد `meta/seeded = true`) تصبح القاعدة هي المصدر.

## 3) تسجيل الدخول بـ Google
Authentication > Sign-in method > Google > Enable. Settings > Authorized domains > أضف `thabitalgodai.github.io` (تم).

## 4) صلاحية Admin (للوحة لاحقاً)
لا توجد صلاحية Admin في كود الموقع. تُمنح فقط من الكونسول: سجّل الدخول للموقع بحسابك مرة، ثم Authentication > Users وانسخ UID حسابك، ثم في Data أضف: `admins/<UID> = true`. القواعد تمنع أي مستخدم من كتابة `admins`.

## 5) App Check (اختياري لكن موصى به)
1. أنشئ مفتاح reCAPTCHA v3 على https://www.google.com/recaptcha/admin (النطاق `thabitalgodai.github.io`).
2. Firebase > App Check > Apps > سجّل تطبيق الويب بمزوّد reCAPTCHA v3 والصق المفتاح السري هناك فقط.
3. ضع مفتاح الموقع (Site key) العام في `assets/js/config.js` داخل `APP_CHECK_SITE_KEY`.
4. اترك Enforce مغلقاً يوماً، راقب الطلبات، ثم فعّله لـ Realtime Database.
لا تفعّل Enforce قبل وضع المفتاح، وإلا يتوقف الموقع عن القراءة.

## هيكل قاعدة البيانات
| العقدة | المحتوى | الكتابة |
|---|---|---|
| meta | seeded, schemaVersion | الكونسول فقط |
| site_settings | الاسم، الدور، SEO، الوصف | Admin |
| contact | email + links (facebook/whatsapp/telegram/github/linkedin/...) لكل رابط: label,url,icon,order,status | Admin |
| profile.about | فقرتا النبذة (p1,p2) ثنائية اللغة | Admin |
| homepage.sections | إظهار/إخفاء أقسام الرئيسية (true/false) | Admin |
| app_categories | تصنيفات التطبيقات | Admin |
| apps/{appId} | بيانات التطبيق المنشور فقط (status = published) | Admin |
| drafts/apps/{appId} | مسودات ومخفي (قراءة وكتابة Admin فقط) | Admin |
| reviews/{appId}/{uid} | تقييم المستخدم: rating(1-5), text, name, photo, createdAt, updatedAt | صاحب الحساب فقط (المفتاح هو uid، فتقييم واحد لكل مستخدم) |
| admin_replies/{appId}/{uid} | رد الإدارة على تقييم ذلك المستخدم: text, createdAt, status | Admin |
| articles | categories + items/{id} ; المحتوى الكامل في article_content/{id}/{ar,en} (Markdown) | Admin |
| skills, resume, resources, faq, changelog, snippets | كما في ملفات data/*.json | Admin |
| users/{uid} | محجوز، لا يكتب فيه الموقع | صاحبه |
| admins/{uid} | true | الكونسول فقط |

حقول التطبيق: name{ar,en}, short{ar,en}, description{ar,en}, categoryId, stage(completed|in-progress|experimental), status, featured, order, developer{ar,en}, iconUrl (رابط ImgBB), iconKey (أيقونة بديلة), screenshots[روابط ImgBB], features{ar[],en[]}, whatsNew{ar,en}, version, sizeMB, minAndroid, apkUrl (رابط GitHub Releases المباشر)، releases[{version,date,notes,apkUrl}], links[], createdAt, updatedAt (YYYY-MM-DD), tech[].

## إضافة تطبيق (حتى تجهز لوحة الإدارة)
1. ارفع الـ APK في GitHub Releases وانسخ الرابط المباشر للملف.
2. ارفع الأيقونة واللقطات في ImgBB وانسخ روابط `i.ibb.co` المباشرة.
3. في Realtime Database > apps أضف عقدة بمعرّف جديد (مثل `my-app`) وانسخ بنية أي تطبيق موجود.
الصور تقبل فقط روابط https. روابط الصور المسموحة في CSP: `i.ibb.co` و`*.ibb.co`.

## حدود لا يمكن حلها بدون خادم (بصراحة)
- عدد التحميلات: غير مُنفّذ. النقرات على رابط خارجي لا يمكن عدّها بشكل موثوق بدون Backend، وكتابة عامة في القاعدة ممنوعة.
- متوسط التقييم وتوزيعه يُحسبان في المتصفح من تقييمات المستخدمين الفعلية (آخر 200 تقييم لكل تطبيق)، فلا يمكن لأحد تغييره يدوياً. عند تجاوز 200 تقييم يلزم عداد موثوق من الخادم.
- لا يمكن منع مستخدم مسجل من إرسال تقييمات مسيئة. الإدارة تستطيع حذف أي تقييم من الكونسول أو اللوحة (القواعد تسمح للأدمن بالحذف فقط).
- App Check يقلل الطلبات غير الموثوقة لكنه لا يمنع كل إساءة.

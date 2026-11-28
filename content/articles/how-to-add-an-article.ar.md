> مقال نموذجي. يشرح نظام المدونة فقط وليس مقالاً منشوراً. احذفه عند إضافة أول مقال حقيقي.

تقرأ المدونة مقالاتها من ملفات Markdown. لا توجد قاعدة بيانات ولا خطوة بناء.

## الخطوة الأولى: اكتب ملف Markdown

أنشئ ملفاً لكل لغة داخل `content/articles/` وسمّه باسم معرّف المقال:

```text
content/articles/my-first-post.ar.md
content/articles/my-first-post.en.md
```

## الخطوة الثانية: سجّله في articles.json

أضف عنصراً إلى `data/articles.json`:

```json
{
  "id": "my-first-post",
  "category": "guides",
  "tags": ["android"],
  "published": "2026-12-01",
  "updated": "2026-12-01",
  "title": { "ar": "عنوان", "en": "Title" },
  "excerpt": { "ar": "ملخص", "en": "Summary" },
  "file": {
    "ar": "content/articles/my-first-post.ar.md",
    "en": "content/articles/my-first-post.en.md"
  }
}
```

## الخطوة الثالثة: ارفع التغييرات

ارفع الملفات إلى المستودع. يظهر المقال في المدونة مع وقت القراءة وجدول المحتويات والوسوم والمقالات ذات الصلة.

## ما يدعمه Markdown هنا

العناوين والفقرات و**الخط العريض** و*المائل* و`الكود المضمّن` والروابط والقوائم والاقتباسات وكتل الأكواد مع زر النسخ. لا يُعرض HTML الخام أبداً، وهذا يحافظ على أمان المدونة.

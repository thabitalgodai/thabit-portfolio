> مقال نموذجي. يلخّص نقاطاً عامة ومعروفة وليس مكتوباً كمقال منشور.

العربية تحتاج إلى واجهات من اليمين إلى اليسار (RTL). يعكس Android الواجهات تلقائياً إذا اتبعت بعض القواعد.

## أعلن دعم RTL

في ملف `AndroidManifest.xml`:

```xml
<application
    android:supportsRtl="true"
    ... />
```

## استخدم start وend

فضّل `start` و`end` على `left` و`right`:

```xml
<TextView
    android:layout_marginStart="16dp"
    android:textAlignment="viewStart" />
```

## اختبر الاتجاهين

غيّر لغة الجهاز إلى العربية أو فعّل خيار "Force RTL layout direction" من خيارات المطوّر، وراجع كل شاشة.

## الأيقونات التي تحمل اتجاهاً

أسهم الرجوع وما يشبهها يجب أن تنعكس في RTL. فعّل `android:autoMirrored="true"` في الرسومات المتجهة عند الحاجة.

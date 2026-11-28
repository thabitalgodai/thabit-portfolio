> Sample article. It summarises general, well-known points and is not written as a published piece.

Arabic needs right-to-left (RTL) layouts. Android mirrors layouts for you when you follow a few rules.

## Declare RTL support

In `AndroidManifest.xml`:

```xml
<application
    android:supportsRtl="true"
    ... />
```

## Use start and end

Prefer `start` and `end` over `left` and `right`:

```xml
<TextView
    android:layout_marginStart="16dp"
    android:textAlignment="viewStart" />
```

## Test both directions

Switch the device language to Arabic, or enable "Force RTL layout direction" in developer options, and check every screen.

## Icons that carry direction

Back arrows and similar icons should mirror in RTL. Set `android:autoMirrored="true"` on vector drawables where it makes sense.

# Ethiopia Radios

אתר לניגון תחנות רדיו מאתיופיה בצורה פשוטה ומהירה. האפליקציה מציגה עמוד ייעודי לכל תחנה, נגן שידור חי עם שמירת העדפות, וגלריה נוחה לנייד ולמסך שולחני.

## תכונות

- גלריה רחבה של תחנות רדיו מאתיופיה עם חיפוש מהיר וסינון מועדפים
- נגן שידור חי עם מצבי טעינה, ניגון, השהיה, שגיאה וניסיון חוזר
- ניתוק וחיבור מחדש לזרם החי בעת השהיה והפעלה
- שמירת עוצמת הקול, מצב השתקה ומועדפים ב-`localStorage` (כולל ביטול השתקה אוטומטי בהזזת הסליידר)
- ניווט תחנה קודמת / הבאה ותמיכה ב-Media Session API (שליטה ממסך הנעילה ומאוזניות)
- חלונית פרטי תחנה מונגשת עם Headless UI `Popover` וקישור חיצוני לחיץ לאתר התחנה
- כתובת ייחודית ומטא-דאטה OpenGraph לכל תחנה
- תמיכה ב-PWA עם אייקוני PNG ו-SVG ובהעדפת תנועה מופחתת

## טכנולוגיות

- [Next.js](https://nextjs.org/) 16
- [React](https://react.dev/) 19
- [Tailwind CSS](https://tailwindcss.com/) 4
- TypeScript
- Headless UI

## הפעלה מקומית

דרישות: Node.js 20 ומעלה ו-pnpm.

```bash
pnpm install
pnpm dev
```

פתחו את כתובת `http://localhost:3000` בדפדפן.

בהתקנה עם pnpm 9 ב-Vercel, יש לשמור על `packages: ["."]` בקובץ
`pnpm-workspace.yaml` כדי שהפרויקט יזוהה כ-workspace תקין.

## פקודות

```bash
pnpm dev     # שרת פיתוח
pnpm build   # build לייצור
pnpm start   # הפעלת build
pnpm lint    # בדיקות ESLint
```

## מבנה רלוונטי

```text
app/
  page.tsx                  # הפניה לתחנת ברירת המחדל
  layout.tsx                # מבנה האתר, מטא-דאטה והגלריה
  manifest.ts               # מניפסט התקנה מסוג PWA
  opengraph-image.tsx       # תמונת OpenGraph ממותגת לשיתוף
  pwa-icon/[size]/route.tsx # יצירת אייקוני PNG סטטיים (180/192/512)
  [slug]/page.tsx           # דף תחנה ייעודי
  components/               # AudioPlayer, RadioGrid, StationIcon
  lib/                      # favicon.ts, preferences.ts
  data/radio_list.ts        # רשימת התחנות והזרמים
  icon.svg                  # אייקון האפליקציה
  apple-icon.svg            # אייקון מכשירי Apple
```

## הוספת תחנה

מגדירים תחנה חדשה במערך `radioSrcs` בקובץ `app/data/radio_list.ts`:

```ts
{
  id: "station_slug",
  name: "Station Name",
  src: "https://stream.example.com/radio",
  contact: "https://station.example.com",
  icon: "https://station.example.com/logo.png",
}
```

הזרמים והלוגואים משתייכים לבעליהם. האפליקציה אינה מאחסנת תוכן אודיו ואינה מתחזקת את התחנות עצמן.

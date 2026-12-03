# Ethiopia Radios

אתר לניגון תחנות רדיו מאתיופיה בצורה פשוטה ומהירה. האפליקציה מציגה עמוד ייעודי לכל תחנה, נגן אודיו זמני וגלריה מתאימה לנייד ולמסך שולחני.

## תכונות

- גלריה של תחנות רדיו מאתיופיה
- נגן אודיו עם הפעלה, עצירה, השתקה ובקרת עוצמת קול
- כתובת ייחודית לכל תחנה
- תמיכה במכשירים ניידים ובמסך רחב
- עיצוב מונגש ותמיכה בהעדפת תנועה מופחתת
- קישורים לאתר הרשמי או לערוץ של כל תחנה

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
  page.tsx              # הפניה לתחנת ברירת המחדל
  layout.tsx            # מבנה האתר, מטא-דאטה והגלריה
  manifest.ts           # מניפסט התקנה מסוג PWA
  [slug]/page.tsx       # דף תחנה ייעודי
  components/           # נגן, גלריה ותצוגת תחנה
  data/radio_list.ts    # רשימת התחנות והזרמים
  icon.svg              # אייקון האפליקציה
  apple-icon.svg        # אייקון מכשירי Apple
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

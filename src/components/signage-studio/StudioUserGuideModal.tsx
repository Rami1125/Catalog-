import { Award, BookOpen, Clock, Film, MonitorPlay, Save, Tag, Video, X } from "lucide-react";

type GuideTabTarget = "timing" | "videos" | "potm" | "promo" | "productVideos";

interface StudioUserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToTab: (tab: GuideTabTarget) => void;
}

const GUIDE_SECTIONS: Array<{
  num: string;
  tab: GuideTabTarget;
  title: string;
  summary: string;
  steps: string[];
  icon: typeof Clock;
}> = [
  {
    num: "01",
    tab: "timing",
    title: "תזמון שקופיות, מעבר 3/4 מוצרים ואפקטים",
    summary: "שליטה בקצב החלפת המוצרים, תדירות סרטוני המעברון ואנימציות המעבר.",
    steps: [
      "בחרו את משך ההצגה של כל שקופית מוצר (6 עד 60 שניות) ואת משך סרטון המעברון.",
      "סמנו כל כמה מוצרים (מומלץ כל 3 או 4 מוצרים) יתנגן סרטון MP4 מקומי במסך מלא.",
      "הפעילו את 'ניגון סרטון אוטומטי בתוך שקופית מוצר' להקרנת וידאו מהעמודה videoUrl.",
      "בחרו אפקט עלייה (כניסה) ואפקט עזיבה (יציאה), ולחצו 'נגן הדגמה במוניטור' לבדיקה חיה.",
    ],
    icon: Clock,
  },
  {
    num: "02",
    tab: "videos",
    title: "מאגר סרטוני וידאו והעלאה ל-Google Drive",
    summary: "שליטה ברשימת הסרטונים המתנגנים בין המוצרים והעלאה ישירה לענן בזמן אמת.",
    steps: [
      "כל קבצי ה-MP4 מתיקיית השילוט נטענים אוטומטית וניתנים להפעלה, השהיה וסידור מחדש בחצים.",
      "התחברו פעם אחת עם Google בחלק העליון כדי להעלות קבצי MP4/WebM ישירות לתיקיית הדרייב של סבן.",
      "כל סרטון שמועלה מתקבל כקישור שידור חי, נשמר בענן ומופעל מיד במוניטור התצוגה ובמסכי החנות.",
    ],
    icon: Film,
  },
  {
    num: "03",
    tab: "potm",
    title: "כלי עזר — מוצר החודש",
    summary: "הבלטת מוצר דגל מהקטלוג בראש סבב השידור ובתדירות חוזרת קבועה.",
    steps: [
      "חפשו מק״ט או שם מוצר מתוך מילון_לוגיסט וסמנו 'מוצר החודש פעיל בשידור'.",
      "ערכו את התווית, הכותרת והתיאור (ללא מחירים), וקבעו משך הצגה ייעודי ותדירות הופעה.",
      "ניתן להעלות תמונת מוצר וסרטון MP4 ישירות ל-Google Drive או לבחור מהמאגר הקיים.",
    ],
    icon: Award,
  },
  {
    num: "04",
    tab: "promo",
    title: "בניית כרטיס מוצר במבצע",
    summary: "יצירת שקופיות מבצע והטבות קבלנים בעיצוב בולט וללא הצגת מחיר.",
    steps: [
      "לחצו על 'כרטיס מבצע / מוצר חדש' ובחרו סוג כרטיס (מוצר במבצע / הטבת קבלנים / חדש במגרש).",
      "ניתן לקשר מק״ט קיים כדי למלא תמונה, מחסן ומפרט בלחיצה, או להעלות תמונה/סרטון ל-Drive.",
      "הוסיפו תנאי הטבה לדלפק, סניף איסוף וסרטון MP4 (רשות), ולחצו 'הצג במוניטור' לבדיקה.",
    ],
    icon: Tag,
  },
  {
    num: "05",
    tab: "productVideos",
    title: "תמונות מוצרים וניגון וידאו אוטומטי (videoUrl)",
    summary: "העלאת תמונות מוצר והצגת סרטוני הדגמה רצים לכל מק״ט בזמן אמת.",
    steps: [
      "בלשונית זו תוכלו להעלות תמונה חדשה או סרטון MP4 לכל מק״ט ישירות ל-Google Drive.",
      "כל מוצר שמופיע עבורו קישור תקין בעמודת videoUrl בגיליון או בסטודיו ינגן את הוידאו אוטומטית.",
      "בכל תקלת טעינה של קישור חיצוני, המסך יבצע גיבוי אוטומטי לתמונת המוצר ללא מסך שחור.",
    ],
    icon: Video,
  },
  {
    num: "06",
    tab: "timing",
    title: "שמירה בענן אונליין ושידור חי למסכים",
    summary: "סנכרון אוטומטי בענן למסך השילוט 24/7 במערכת MonitorsAnywhere.",
    steps: [
      "לאחר התחברות לחשבון Google של סבן, כל שינוי בסטודיו נשמר אוטומטית אונליין ומתעדכן מיידית במסך.",
      "להטמעה ב-MonitorsAnywhere: העתיקו את הקישור הראשי או בחרו קישור ייעודי לסניף החרש 10 / התלמיד 6.",
      "לפתיחה מיידית של התצוגה הרחבה לחצו על 'פתח מסך שידור 24/7' בפינה השמאלית העליונה.",
    ],
    icon: Save,
  },
];

export function StudioUserGuideModal({ isOpen, onClose, onJumpToTab }: StudioUserGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4 overflow-y-auto font-sans"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <span className="size-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <BookOpen className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-black leading-tight">
                מדריך למשתמש — סטודיו ניהול שילוט MonitorsAnywhere
              </h2>
              <p className="text-xs text-slate-300">
                הוראות הפעלה תמציתיות למפעילי הדלפק ומנהלי השילוט בסניפי ח. סבן (1994)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="size-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
            aria-label="סגור מדריך"
          >
            <X className="size-5" />
          </button>
        </header>

        <div className="p-6 overflow-y-auto space-y-4 bg-[#F8FAFC]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GUIDE_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              return (
                <article
                  key={sec.num}
                  className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Icon className="size-4 text-amber-600 shrink-0" />
                        <h3 className="text-sm font-black text-slate-950">
                          {sec.num}. {sec.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed">{sec.summary}</p>

                    <ol className="space-y-1.5 text-xs text-slate-700 list-decimal list-inside leading-relaxed">
                      {sec.steps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToTab(sec.tab);
                        onClose();
                      }}
                      className="text-xs font-bold text-amber-700 hover:text-amber-900 cursor-pointer"
                    >
                      עבור לכלי זה &larr;
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <footer className="px-6 py-3.5 bg-white border-t border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <p className="text-xs text-slate-500">
            טיפ מהיר: ניתן לבדוק כל שינוי במוניטור 16:9 בצד שמאל לפני הפרסום למסכי החנות.
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/monitorsanywhere"
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 flex items-center gap-1.5"
            >
              <MonitorPlay className="size-3.5 text-amber-600" />
              <span>תצוגת מסך חי</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              סגור מדריך
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

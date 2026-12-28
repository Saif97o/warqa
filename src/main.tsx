import {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
  lazy,
  Suspense,
  Component,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  Moon,
  Globe2,
  CircleHelp,
  ShieldCheck,
  Printer,
  FileDown,
  Camera,
  Upload,
  Images,
  LoaderCircle,
  Play,
  LockKeyhole,
} from "lucide-react";
import { defaults, layout, type Row, type Photo, type T } from "./layout";
import { readPhoto, example } from "./photos";
import { Preview } from "./Preview";
import { Settings } from "./Settings";
import { People } from "./People";
import { IconButton, Modal } from "./ui";
import "./style.css";
const Editor = lazy(() => import("./Editor"));
type Target = [number, number];
const pref = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
function App() {
  const [ar, language] = useState(pref("lang") !== "en"),
    [dark, theme] = useState(pref("theme") !== "light");
  const t = useCallback<T>((a, b) => (ar ? a : b), [ar]);
  const [rows, setRows] = useState<Row[]>([]),
    [s, update] = useState(defaults),
    [page, go] = useState(0);
  const [enhance, setEnhance] = useState(true);
  const [auto, crop] = useState(true),
    [paired, pair] = useState(true),
    [busy, loading] = useState(false),
    [drag, hover] = useState(false);
  const [target, edit] = useState<Target | null>(null),
    [help, guide] = useState(false),
    [notice, notify] = useState("");
  const files = useRef<HTMLInputElement>(null),
    camera = useRef<HTMLInputElement>(null),
    dest = useRef<Target | null>(null);
  const pages = useMemo(() => layout(rows, s), [rows, s]);
  const current = Math.max(0, Math.min(page, pages.length - 1));
  useEffect(() => {
    if (current !== page) go(current);
  }, [current, page]);
  useEffect(() => {
    const root = document.documentElement;
    root.lang = ar ? "ar" : "en";
    root.dir = ar ? "rtl" : "ltr";
    root.dataset.theme = dark ? "dark" : "light";
    document.title = t(
      "ورقة | استوديو طباعة المستمسكات",
      "Warqa | ID print studio",
    );
    document
      .querySelector("meta[name=theme-color]")
      ?.setAttribute("content", dark ? "#10111b" : "#f6f6fc");
    try {
      localStorage.setItem("lang", root.lang);
      localStorage.setItem("theme", root.dataset.theme);
    } catch {}
  }, [ar, dark, t]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => notify(""), 6000);
    return () => clearTimeout(id);
  }, [notice]);
  function pick(i?: number, j?: number) {
    dest.current = i === undefined ? null : [i, j!];
    files.current!.multiple = !dest.current;
    files.current!.click();
  }
  function replace([i, j]: Target, p: Photo) {
    setRows((rs) =>
      rs.map((r, k) =>
        k === i ? { ...r, sides: r.sides.map((v, l) => (l === j ? p : v)) } : r,
      ),
    );
  }
  async function ingest(input: File[], where: Target | null = null) {
    if (busy || !input.length || target || help) return;
    loading(true);
    let failed = 0,
      accepted: Photo[] = [];
    try {
      for (const f of input) {
        try {
          accepted.push(await readPhoto(f, auto, enhance, s.w >= s.h));
        } catch {
          failed++;
        }
      }
      if (where && accepted.length) replace(where, accepted[0]);
      else if (accepted.length)
        setRows((prev) => {
          const next = prev.map((r) => ({ ...r, sides: [...r.sides] }));
          for (const p of accepted) {
            let row = next.at(-1);
            if (!row || row.sides[1] || (!paired && row.sides[0])) {
              row = { name: "", sides: [null, null] };
              next.push(row);
            }
            row.sides[row.sides[0] ? 1 : 0] = p;
          }
          return next;
        });
      notify(
        failed
          ? t(
              "تعذّر فتح بعض الصور. استخدم JPG أو PNG أو WebP حتى 30 ميغابايت.",
              "Some files failed. Use JPG, PNG or WebP up to 30 MB each.",
            )
          : accepted.some((p) => p.review)
            ? t(
                "لم تتضح كل الحواف. احتفظنا بالإطار الكامل للصور المعلّمة للمراجعة.",
                "Some edges are unclear. Review the flagged uncropped images.",
              )
            : t(
                "راجع القص وترتيب الوجه والظهر قبل الطباعة.",
                "Check cropping and side order before printing.",
              ),
      );
    } finally {
      loading(false);
    }
  }
  useEffect(() => {
    const pasting = (e: ClipboardEvent) => {
      if (e.clipboardData?.files.length)
        void ingest([...e.clipboardData.files]);
    };
    const prevent = (e: DragEvent) => e.preventDefault();
    window.addEventListener("paste", pasting);
    window.addEventListener("dragover", prevent);
    window.addEventListener("drop", prevent);
    return () => {
      window.removeEventListener("paste", pasting);
      window.removeEventListener("dragover", prevent);
      window.removeEventListener("drop", prevent);
    };
  });
  async function word() {
    loading(true);
    try {
      const { saveWord } = await import("./word.js");
      saveWord(pages, s.borders);
    } catch {
      notify(
        t(
          "تعذّر إنشاء الملف. جرّب دفعة أصغر.",
          "Export failed. Try fewer images.",
        ),
      );
    } finally {
      loading(false);
    }
  }
  const disabled = !pages.length || busy;
  return (
    <>
      <header>
        <nav>
          <div className="flex brand">
            <img
              width="39"
              height="39"
              src={import.meta.env.BASE_URL + "mark.svg"}
              alt=""
            />
            <strong>{t("ورقة", "Warqa")}</strong>
            <span dir="ltr">PRINT STUDIO</span>
          </div>
          <div className="flex navtools">
            <IconButton
              icon={CircleHelp}
              label={t("دليل الاستخدام", "How to use")}
              action={() => guide(true)}
            />
            <IconButton
              icon={dark ? Sun : Moon}
              label={
                dark
                  ? t("المظهر الفاتح", "Light theme")
                  : t("المظهر الداكن", "Dark theme")
              }
              action={() => theme(!dark)}
            />
            <button className="language" onClick={() => language(!ar)}>
              <Globe2 />
              {t("English", "العربية")}
            </button>
          </div>
        </nav>
      </header>
      <main>
        <div className="between title">
          <div>
            <div className="eyebrow">
              <i />
              {t("مساحة العمل", "WORKSPACE")}
            </div>
            <h1>{t("طباعة المستمسكات", "ID print studio")}</h1>
          </div>
          <div className="flex actions">
            <button disabled={disabled} onClick={word}>
              <FileDown />
              {t("تصدير Word", "Export Word")}
            </button>
            <button
              disabled={disabled}
              className="primary"
              onClick={() => window.dispatchEvent(new Event("warqa-all"))}
            >
              <Printer />
              {t("طباعة مباشرة", "Print all")}
            </button>
          </div>
        </div>
        <div className="workspace">
          <div className="sidebar">
            <section className="panel uploads">
              <div className="between">
                <h2>
                  <Images />
                  {t("صور المستمسكات", "ID photos")}
                </h2>
                <button
                  className="link"
                  disabled={busy}
                  onClick={() => setRows([...rows, example()])}
                >
                  <Play />
                  {t("جرّب مثالاً", "Try sample")}
                </button>
              </div>
              <input
                hidden
                ref={files}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  void ingest([...e.target.files!], dest.current);
                  e.target.value = "";
                }}
              />
              <input
                hidden
                ref={camera}
                type="file"
                capture="environment"
                accept="image/*"
                onChange={(e) => {
                  void ingest([...e.target.files!]);
                  e.target.value = "";
                }}
              />
              <div
                className={"drop " + (drag ? "over" : "")}
                onDragOver={(e) => {
                  e.preventDefault();
                  hover(true);
                }}
                onDragLeave={() => hover(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  hover(false);
                  void ingest([...e.dataTransfer.files]);
                }}
              >
                <button
                  className="dropzone"
                  disabled={busy}
                  onClick={() => pick()}
                >
                  <span className="art" aria-hidden="true">
                    <i />
                    <i />
                    <b>
                      <Upload />
                    </b>
                  </span>
                  <strong>
                    {busy
                      ? t("جارٍ التجهيز…", "Processing…")
                      : t("اسحب الصور هنا", "Drop photos here")}
                  </strong>
                  <small dir="ltr">
                    JPG &nbsp; · &nbsp; PNG &nbsp; · &nbsp; WEBP
                  </small>
                </button>
                <div className="flex">
                  <button
                    disabled={busy}
                    className="choose"
                    onClick={() => pick()}
                  >
                    {busy ? <LoaderCircle className="spin" /> : <Upload />}
                    {t("اختيار الصور", "Choose photos")}
                  </button>
                  <IconButton
                    disabled={busy}
                    icon={Camera}
                    label={t("التقاط صورة", "Take photo")}
                    action={() => camera.current!.click()}
                  />
                </div>
              </div>
              <div className="segment">
                {[true, false].map((v) => (
                  <button
                    key={String(v)}
                    aria-pressed={paired === v}
                    onClick={() => pair(v)}
                  >
                    {v
                      ? t("وجه ثم ظهر", "Front & back")
                      : t("وجوه فقط", "Fronts only")}
                  </button>
                ))}
              </div>
              <label className="between">
                {t("كشف حدود المستمسك وقصّه", "Auto crop & straighten")}
                <input
                  type="checkbox"
                  checked={auto}
                  onChange={() => crop(!auto)}
                />
              </label>
              <label className="between">
                {t("توضيح الصور تلقائياً", "Auto enhance photos")}
                <input
                  type="checkbox"
                  checked={enhance}
                  onChange={(e) => setEnhance(e.target.checked)}
                />
              </label>
              <small>
                {t(
                  "تُطبّق الخيارات على الصور الجديدة. اضغط على المصغّرة لتعديل النتيجة.",
                  "Applies to new photos. Tap a thumbnail to adjust the result.",
                )}
              </small>
              {!!rows.length && (
                <fieldset disabled={busy}>
                  <People
                    rows={rows}
                    update={setRows}
                    pick={pick}
                    edit={(i, j) => edit([i, j])}
                    t={t}
                  />
                </fieldset>
              )}
            </section>
            <Settings s={s} update={update} t={t} />
            <div className="privacy">
              <ShieldCheck />
              {t(
                "تُعالَج صورك على جهازك وتُمسح عند تحديث الصفحة.",
                "Images stay on this device and clear on reload.",
              )}
            </div>
          </div>
          <Preview
            pages={pages}
            page={current}
            go={go}
            borders={s.borders}
            t={t}
            ar={ar}
            busy={busy}
          />
        </div>
        <footer className="between">
          <span>© 2026 Saif Salah Saeed Al-Nuaimi</span>
          <span>
            {t(
              "للحجم الفعلي اختر A4 بنسبة 100% دون ملاءمة.",
              "Print on A4 at 100% with scaling off.",
            )}
          </span>
        </footer>
      </main>
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
      {target && (
        <Suspense
          fallback={<div className="toast">{t("جارٍ التحميل", "Loading…")}</div>}
        >
          <Editor
            landscape={s.w >= s.h}
            t={t}
            close={() => edit(null)}
            photo={rows[target[0]].sides[target[1]]!}
            save={(p) => {
              replace(target, p);
              edit(null);
            }}
          />
        </Suspense>
      )}
      {help && (
        <Modal
          title={t("دليل الاستخدام", "How to use")}
          close={() => guide(false)}
          exit={t("إغلاق", "Close")}
        >
          <ol>
            <li>
              {t(
                "اختر طريقة الإدخال قبل إضافة الصور. أضف الوجه ثم الظهر لكل فرد أو اختر وجوهاً فقط. يمكنك لصق صورة أو سحبها.",
                "Pick an import mode first. Add front then back for each person, or fronts only. Paste or drop photos.",
              )}
            </li>
            <li>
              {t(
                "صوّر كل جهة منفردة فوق خلفية متباينة. اضغط على المصغّرة لضبط الزوايا أو التدوير. راجع ترتيب الصور يدوياً.",
                "Photograph each side on a contrasting surface. Select a thumbnail to adjust corners or rotate. Check the import order.",
              )}
            </li>
            <li>
              {t(
                "اضبط القياس لجميع الصور. تُمدّد كل صورة لتملأ القياس المحدّد. استخدم الأسهم لترتيب الأفراد. لا تظهر الأسماء على الورق.",
                "Set one size for the batch. Images stretch to fill it. Use arrows to reorder people. Names stay off the sheets.",
              )}
            </li>
            <li>
              {t(
                "لطباعة الكل استخدم زر الطباعة أو Ctrl+P. اختر طابعتك أو حفظ PDF، ثم A4 بمقياس 100% دون هوامش أو رؤوس. قِس نسخة تجريبية أولاً.",
                "Print all with Ctrl+P or the print button. Select a printer or Save as PDF. Use A4, 100%, no margins or headers. Measure a test print.",
              )}
            </li>
            <li>
              {t(
                "صدّر Word للحصول على صور منفصلة قابلة للتحريك. احذف الملفات الحسّاسة من جهازك بعد الاستخدام.",
                "Export Word for individually positioned images. Delete sensitive downloads when finished.",
              )}
            </li>
          </ol>
          <p className="flex">
            <LockKeyhole />
            {t(
              "تُحفظ تفضيلات اللغة والمظهر فقط.",
              "Only language and theme preferences are saved.",
            )}
          </p>
        </Modal>
      )}
    </>
  );
}
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main>تعذّر تشغيل الأداة. أعد تحميل الصفحة. Please reload the page.</main>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById("root")!).render(
  <Boundary>
    <App />
  </Boundary>,
);

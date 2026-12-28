import { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Maximize2,
  Printer,
  Layers3,
  ScanLine,
} from "lucide-react";
import type { Tile, T } from "./layout";
import { IconButton } from "./ui";
function Tiles({ tiles, borders }: { tiles: Tile[]; borders: boolean }) {
  return tiles.map(({ src, x, y, w, h }, i) => (
    <img
      key={i}
      src={src}
      alt=""
      style={{
        left: x / 2.1 + "%",
        top: y / 2.97 + "%",
        width: w / 2.1 + "%",
        height: h / 2.97 + "%",
        outline: borders ? ".15mm solid #777" : undefined,
      }}
    />
  ));
}
export function Preview({
  pages,
  page,
  go,
  borders,
  t,
  ar,
  busy,
}: {
  pages: Tile[][];
  page: number;
  go: (p: number) => void;
  borders: boolean;
  t: T;
  ar: boolean;
  busy: boolean;
}) {
  const [zoom, scale] = useState(100),
    [printing, lock] = useState(false);
  const printArea = useRef<HTMLDivElement>(null);
  const count = pages.length;
  useEffect(() => {
    const el = printArea.current!;
    function clear() {
      el.querySelectorAll("div").forEach((d) => (d.hidden = false));
    }
    async function print(one = false) {
      if (busy || !count || printing || document.querySelector("dialog[open]"))
        return;
      lock(true);
      try {
        el.querySelectorAll("div").forEach(
          (d, i) => (d.hidden = one && page !== i),
        );
        await Promise.all(
          [...el.querySelectorAll("img")]
            .filter((i) => !i.parentElement!.hidden)
            .map((img) => img.decode()),
        );
        window.print();
      } catch {
        clear();
        alert(
          t(
            "تعذّرت الطباعة. افتح الملف في متصفح يدعم الطباعة.",
            "Print failed. Open the app in a browser with print support.",
          ),
        );
      } finally {
        lock(false);
      }
    }
    const all = () => void print(),
      single = () => void print(true);
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyP") {
        e.preventDefault();
        all();
      }
    }
    window.addEventListener("keydown", key);
    window.addEventListener("afterprint", clear);
    window.addEventListener("warqa-all", all);
    window.addEventListener("warqa-one", single);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("afterprint", clear);
      window.removeEventListener("warqa-all", all);
      window.removeEventListener("warqa-one", single);
    };
  }, [pages, page, busy, printing, t, count]);
  return (
    <>
      <section className="preview panel">
        <div className="between previewhead">
          <h2>
            <Layers3 />
            {t("معاينة الطباعة", "Print preview")}
          </h2>
          <span className="chip" dir="ltr">
            A4 &nbsp; · &nbsp; 210 × 297 mm
          </span>
        </div>
        <div className="desk">
          <div
            className="paperWrap"
            style={
              { width: zoom + "%", "--z": zoom / 100 } as React.CSSProperties
            }
          >
            <div key={page} className="sheet screen" dir="ltr">
              {count ? (
                <Tiles tiles={pages[page]} borders={borders} />
              ) : (
                <>
                  <div className="guide" />
                  <div className="empty">
                    <div className="scan">
                      <ScanLine />
                    </div>
                    <strong>
                      {t("هنا تظهر مستمسكاتك", "Your sheets will appear here")}
                    </strong>
                    <small>
                      {t(
                        "أضف صورة أو جرّب المثال للمعاينة",
                        "Add a photo or try the sample",
                      )}
                    </small>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="between tools">
          <div className="flex">
            <IconButton
              label={t("السابق", "Previous")}
              icon={ar ? ChevronRight : ChevronLeft}
              disabled={!page}
              action={() => go(page - 1)}
            />
            <b dir="ltr" aria-live="polite">
              {count ? page + 1 : 0} / {count}
            </b>
            <IconButton
              label={t("التالي", "Next")}
              icon={ar ? ChevronLeft : ChevronRight}
              disabled={page + 1 >= count}
              action={() => go(page + 1)}
            />
          </div>
          <div className="flex" dir="ltr">
            <IconButton
              icon={Minus}
              label={t("تصغير", "Zoom out")}
              disabled={zoom <= 50}
              action={() => scale(zoom - 25)}
            />
            <b>{zoom}%</b>
            <IconButton
              icon={Plus}
              label={t("تكبير", "Zoom in")}
              disabled={zoom >= 250}
              action={() => scale(zoom + 25)}
            />
            <IconButton
              icon={Maximize2}
              label={t("ملاءمة", "Fit")}
              action={() => scale(100)}
            />
          </div>
        </div>
        <button
          className="single"
          disabled={!count || busy || printing}
          onClick={() => window.dispatchEvent(new Event("warqa-one"))}
        >
          <Printer />
          {t("طباعة الصفحة الحالية", "Print current page")}
        </button>
      </section>
      <div className="prints" ref={printArea} dir="ltr">
        {pages.map((tiles, i) => (
          <div key={i} className="sheet">
            <Tiles tiles={tiles} borders={borders} />
          </div>
        ))}
      </div>
    </>
  );
}

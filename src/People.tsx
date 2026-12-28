import {
  ArrowUp,
  ArrowDown,
  ArrowLeftRight,
  Trash2,
  Plus,
  Crop,
  RefreshCcw,
  X,
  UserPlus,
} from "lucide-react";
import { IconButton } from "./ui";
import type { T, Row } from "./layout";
export function People({
  rows,
  update,
  pick,
  edit,
  t,
}: {
  rows: Row[];
  update: (r: Row[]) => void;
  pick: (i: number, j: number) => void;
  edit: (i: number, j: number) => void;
  t: T;
}) {
  function move(i: number, j: number) {
    const copy = [...rows];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    update(copy);
  }
  function change(i: number, r: Row) {
    update(rows.map((v, k) => (k === i ? r : v)));
  }
  return (
    <div className="people">
      <div className="between">
        <h3>
          {t("الأفراد", "People")} · {rows.length}
        </h3>
        <button
          className="link"
          onClick={() => {
            if (confirm(t("مسح كل الصور؟", "Clear all photos?"))) update([]);
          }}
        >
          {t("مسح الكل", "Clear all")}
        </button>
      </div>
      {rows.map((r, i) => (
        <article key={i}>
          <div className="flex">
            <input
              aria-label={t("اسم اختياري", "Optional name")}
              placeholder={t("الفرد ", "Person ") + (i + 1)}
              value={r.name}
              onChange={(e) => change(i, { ...r, name: e.target.value })}
            />
            <IconButton
              label={t("أعلى", "Move up")}
              icon={ArrowUp}
              action={() => move(i, i - 1)}
              disabled={!i}
            />
            <IconButton
              label={t("أسفل", "Move down")}
              icon={ArrowDown}
              action={() => move(i, i + 1)}
              disabled={i === rows.length - 1}
            />
            <IconButton
              label={t("تبديل", "Swap sides")}
              icon={ArrowLeftRight}
              action={() => change(i, { ...r, sides: [...r.sides].reverse() })}
            />
            <IconButton
              label={t("حذف", "Remove person")}
              icon={Trash2}
              action={() => update(rows.filter((_, k) => k !== i))}
            />
          </div>
          <div className="two">
            {r.sides.map((p, j) => {
              const side = j ? t("الظهر", "Back") : t("الوجه", "Front");
              return p ? (
                <div key={j} className="thumb">
                  <button onClick={() => edit(i, j)}>
                    <img loading="lazy" src={p.src} alt={side} />
                    <Crop />
                    {side}
                    {(p.review || p.detected || p.enhanced) && (
                      <small
                        style={{
                          width: "100%",
                          color: p.review ? "var(--accent)" : "var(--mint)",
                        }}
                      >
                        {[
                          p.review
                            ? t("راجع القص", "Check crop")
                            : p.detected
                              ? t("قص تلقائي", "Auto cropped")
                              : null,
                          p.enhanced ? t("محسّنة", "Enhanced") : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </small>
                    )}
                  </button>
                  <div className="flex">
                    <IconButton
                      icon={RefreshCcw}
                      label={t("استبدال", "Replace")}
                      action={() => pick(i, j)}
                    />
                    <IconButton
                      icon={X}
                      label={t("إزالة الصورة", "Remove image")}
                      action={() =>
                        change(i, {
                          ...r,
                          sides: r.sides.map((a, k) => (k === j ? null : a)),
                        })
                      }
                    />
                  </div>
                </div>
              ) : (
                <button className="blank" onClick={() => pick(i, j)} key={j}>
                  <Plus />
                  {side}
                </button>
              );
            })}
          </div>
        </article>
      ))}
      <button
        onClick={() => update([...rows, { name: "", sides: [null, null] }])}
      >
        <UserPlus />
        {t("إضافة فرد", "Add person")}
      </button>
    </div>
  );
}

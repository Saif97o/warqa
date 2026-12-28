import { detect, clarify } from "./scanner";
import { useState, useRef, useEffect } from "react";
import { RotateCw, Scan, Maximize, Check } from "lucide-react";
import {
  load,
  fit,
  canvas,
  jpg,
  valid,
  corners,
  warp,
  type Point,
} from "./image.js";
import { Modal } from "./ui";
import type { Photo, T } from "./layout";
export default function Editor({
  landscape,
  photo,
  t,
  close,
  save,
}: {
  landscape: boolean;
  photo: Photo;
  t: T;
  close: () => void;
  save: (p: Photo) => void;
}) {
  const [image, setImage] = useState<HTMLCanvasElement>(),
    [points, set] = useState(photo.points),
    [err, error] = useState(false);
  const [enhance, toggle] = useState(!!photo.enhanced),
    [preview, show] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  useEffect(() => {
    load(photo.original)
      .then((i) => setImage(fit(i, 2400)))
      .catch(() => error(true));
  }, [photo]);
  const change = (k: number, x: number, y: number) => {
    const limit = (a: number) => Math.max(0, Math.min(1, a));
    set((ps) => ps.map((v, i) => (i === k ? [limit(x), limit(y)] : v)));
    error(false);
  };
  function rotate() {
    if (!image) return;
    const c = canvas(image.height, image.width),
      g = c.getContext("2d")!;
    g.translate(c.width, 0);
    g.rotate(Math.PI / 2);
    g.drawImage(image, 0, 0);
    setImage(c);
    const p = points.map(([x, y]): Point => [1 - y, x]);
    p.unshift(p.pop()!);
    set(p);
  }
  return (
    <Modal
      title={t("ضبط الزوايا", "Adjust corners")}
      close={close}
      exit={t("إغلاق", "Close")}
    >
      <p>
        {t(
          "اسحب الدوائر إلى زوايا البطاقة أو حرّكها بأسهم لوحة المفاتيح.",
          "Drag each handle to a corner or move it with the arrow keys.",
        )}
      </p>
      {image && (
        <>
          {preview && valid(points) ? (
            <img
              style={{
                display: "block",
                width: "100%",
                maxHeight: "48vh",
                objectFit: "contain",
                margin: "14px auto",
              }}
              src={warp(
                fit(image, 1100),
                points,
                enhance ? clarify : undefined,
              )}
              alt={t("نتيجة المعالجة", "Processed preview")}
            />
          ) : (
            <div
              className="crop"
              dir="ltr"
              ref={area}
              style={{
                width: "min(100%, " + (50 * image.width) / image.height + "vh)",
                aspectRatio: String(image.width / image.height),
              }}
            >
              <canvas
                ref={(el) => {
                  if (el) el.getContext("2d")!.drawImage(image, 0, 0);
                }}
                width={image.width}
                height={image.height}
              />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <polygon
                  points={points
                    .map((p) => p.map((x) => x * 100).join(","))
                    .join(" ")}
                  fill="#75ffce22"
                  stroke="#03ce9f"
                  strokeWidth=".65"
                />
              </svg>
              {points.map(([x, y], k) => (
                <button
                  key={k}
                  aria-label={t("زاوية ", "Corner ") + (k + 1)}
                  style={{ left: x * 100 + "%", top: y * 100 + "%" }}
                  onPointerDown={(e) =>
                    e.currentTarget.setPointerCapture(e.pointerId)
                  }
                  onPointerMove={(e) => {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      const r = area.current!.getBoundingClientRect();
                      change(
                        k,
                        (e.clientX - r.left) / r.width,
                        (e.clientY - r.top) / r.height,
                      );
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key.startsWith("Arrow")) {
                      e.preventDefault();
                      change(
                        k,
                        x +
                          (Number(e.key === "ArrowRight") -
                            Number(e.key === "ArrowLeft")) *
                            0.003,
                        y +
                          (Number(e.key === "ArrowDown") -
                            Number(e.key === "ArrowUp")) *
                            0.003,
                      );
                    }
                  }}
                />
              ))}
            </div>
          )}
          <div className="between wrap" style={{ marginBottom: 14 }}>
            <label className="flex">
              <input
                type="checkbox"
                checked={enhance}
                onChange={(e) => {
                  toggle(e.target.checked);
                  show(true);
                }}
              />
              {t("تحسين الوضوح", "Enhance details")}
            </label>
            <button disabled={!valid(points)} onClick={() => show(!preview)}>
              {preview
                ? t("ضبط الزوايا", "Edit corners")
                : t("معاينة النتيجة", "Preview result")}
            </button>
          </div>
          <div className="flex wrap">
            <button onClick={rotate}>
              <RotateCw />
              {t("تدوير", "Rotate")}
            </button>
            <button
              onClick={() => {
                show(false);
                const p = detect(image, landscape);
                error(!p);
                if (p) set(p);
              }}
            >
              <Scan />
              {t("تلقائي", "Auto")}
            </button>
            <button
              onClick={() => {
                show(false);
                set(corners());
                error(false);
              }}
            >
              <Maximize />
              {t("كامل الصورة", "Full image")}
            </button>
            <button
              className="primary"
              disabled={!valid(points)}
              onClick={() => {
                try {
                  save({
                    original: jpg(image),
                    src: warp(image, points, enhance ? clarify : undefined),
                    enhanced: enhance,
                    points,
                  });
                } catch {
                  error(true);
                }
              }}
            >
              <Check />
              {t("تطبيق", "Apply")}
            </button>
          </div>
        </>
      )}
      {(err || !valid(points)) && (
        <p role="alert">
          {t(
            "تعذّر ضبط القص. راجع مواضع الزوايا الأربع.",
            "Check the four corners and adjust manually.",
          )}
        </p>
      )}
    </Modal>
  );
}

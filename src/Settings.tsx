import { SlidersHorizontal, Minus, Plus } from "lucide-react";
import { IconButton } from "./ui";
import { defaults, type Settings as Config, type T } from "./layout";
import { useState } from "react";
function Numeric({
  value,
  min,
  max,
  set,
  label,
}: {
  value: number;
  min: number;
  max: number;
  set: (n: number) => void;
  label: string;
}) {
  const [draft, edit] = useState<string | null>(null);
  return (
    <label>
      {label}
      <input
        dir="ltr"
        type="number"
        step=".01"
        min={min}
        max={max}
        value={draft ?? value}
        onChange={(e) => {
          edit(e.target.value);
          if (e.target.validity.valid && e.target.value) set(+e.target.value);
        }}
        onBlur={() => edit(null)}
      />
    </label>
  );
}
export function Settings({
  s,
  update,
  t,
}: {
  s: Config;
  update: (v: Config) => void;
  t: T;
}) {
  const [custom, show] = useState(false);
  return (
    <section className="panel settings">
      <div className="between">
        <h2>
          <SlidersHorizontal />
          {t("إعدادات الورقة", "Sheet settings")}
        </h2>
        <button
          className="link"
          onClick={() => {
            show(false);
            update(defaults);
          }}
        >
          {t("إعادة الضبط", "Reset")}
        </button>
      </div>
      <label>
        {t("مقاس المستمسك", "Document size")}
        <select
          value={custom ? "custom" : "standard"}
          onChange={(e) => {
            const b = e.target.value === "custom";
            show(b);
            if (!b) update({ ...s, w: defaults.w, h: defaults.h });
          }}
        >
          <option value="standard">
            {t("بطاقة قياسية", "Standard ID")} · ⁦85.6 × 53.98 mm⁩
          </option>
          <option value="custom">{t("قياس مخصّص", "Custom size")}</option>
        </select>
      </label>
      {custom && (
        <div className="two">
          <Numeric
            value={s.w}
            min={30}
            max={190}
            set={(w) => update({ ...s, w })}
            label={t("العرض (ملم)", "Width (mm)")}
          />
          <Numeric
            value={s.h}
            min={20}
            max={277}
            set={(h) => update({ ...s, h })}
            label={t("الارتفاع (ملم)", "Height (mm)")}
          />
        </div>
      )}
      <div className="two">
        <Numeric
          value={s.gap}
          min={0}
          max={20}
          set={(gap) => update({ ...s, gap })}
          label={t("المسافة (ملم)", "Gap (mm)")}
        />
        <div>
          {t("نسخ لكل فرد", "Copies per person")}
          <div className="between step" dir="ltr">
            <IconButton
              icon={Minus}
              label={t("نسخة أقل", "Fewer copies")}
              disabled={s.copies === 1}
              action={() => update({ ...s, copies: s.copies - 1 })}
            />
            {s.copies}
            <IconButton
              icon={Plus}
              label={t("نسخة إضافية", "More copies")}
              disabled={s.copies === 20}
              action={() => update({ ...s, copies: s.copies + 1 })}
            />
          </div>
        </div>
      </div>
      <label className="between">
        {t("الوجه على اليسار", "Front on the left")}
        <input
          type="checkbox"
          checked={s.flip}
          disabled={s.w * 2 + s.gap > 190}
          onChange={() => update({ ...s, flip: !s.flip })}
        />
      </label>
      <label className="between">
        {t("حدود القص", "Cut outlines")}
        <input
          type="checkbox"
          checked={s.borders}
          onChange={() => update({ ...s, borders: !s.borders })}
        />
      </label>
    </section>
  );
}

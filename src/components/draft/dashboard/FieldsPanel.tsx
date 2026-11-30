import { CircleCheck, CircleDashed, PanelLeftClose, Search, Sparkles, UserRound, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { DraftField } from "~/data/staticDraft";

type Filter = "all" | "missing" | "filled";

const prettify = (key: string) =>
  key.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const isFilled = (f: DraftField) => f.value.trim() !== "";

export default function FieldsPanel({
  fields,
  onChange,
  onFocusField,
  onCollapse,
}: {
  fields: DraftField[];
  onChange: (key: string, value: string) => void;
  onFocusField: (key: string | null) => void;
  onCollapse: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const filled = fields.filter(isFilled).length;
  const missing = fields.length - filled;
  const pct = fields.length ? Math.round((filled / fields.length) * 100) : 0;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return fields
      .filter((f) => (filter === "all" ? true : filter === "missing" ? !isFilled(f) : isFilled(f)))
      .filter((f) => !q || prettify(f.field_key).toLowerCase().includes(q) || f.value.toLowerCase().includes(q))
      // Missing fields first so the user sees what still needs attention.
      .sort((a, b) => Number(isFilled(a)) - Number(isFilled(b)));
  }, [fields, filter, query]);

  return (
    <aside className="flex h-full w-[320px] shrink-0 flex-col border-r border-slate-200 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Draft fields</h2>
          <p className="text-xs text-slate-500">Values update the document live</p>
        </div>
        <button
          onClick={onCollapse}
          className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Hide fields panel"
          title="Hide fields panel"
        >
          <PanelLeftClose size={16} />
        </button>
      </div>

      {/* Progress */}
      <div className="mx-4 mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <ProgressRing value={pct} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">
            {filled} of {fields.length} completed
          </p>
          <p className="text-xs text-slate-500">
            {missing === 0 ? "All fields are filled" : `${missing} field${missing > 1 ? "s" : ""} need${missing > 1 ? "" : "s"} your input`}
          </p>
        </div>
      </div>

      {/* Search + filter */}
      <div className="space-y-2.5 px-4 pt-4">
        <div className="relative">
          <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search fields"
            className="h-8 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-7 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 rounded-lg bg-slate-100 p-0.5 text-xs font-medium">
          {(
            [
              ["all", "All", fields.length],
              ["missing", "Missing", missing],
              ["filled", "Filled", filled],
            ] as const
          ).map(([key, label, count]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 transition ${
                filter === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {label}
              <span
                className={`rounded-full px-1.5 text-[10px] ${
                  filter === key
                    ? key === "missing" && count > 0
                      ? "bg-amber-100 text-amber-700"
                      : "bg-slate-100 text-slate-600"
                    : "bg-slate-200/70 text-slate-500"
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Field list */}
      <div className="mt-3 flex-1 space-y-2 overflow-y-auto px-4 pb-4">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <CircleCheck size={28} className="mb-2 text-emerald-500" />
            <p className="text-sm font-medium text-slate-700">
              {filter === "missing" ? "Nothing missing" : "No fields found"}
            </p>
            <p className="text-xs text-slate-500">
              {filter === "missing" ? "Every field in this draft has a value." : "Try a different search."}
            </p>
          </div>
        ) : (
          visible.map((f) => <FieldRow key={f.field_key} field={f} onChange={onChange} onFocusField={onFocusField} />)
        )}
      </div>
    </aside>
  );
}

function FieldRow({
  field,
  onChange,
  onFocusField,
}: {
  field: DraftField;
  onChange: (key: string, value: string) => void;
  onFocusField: (key: string | null) => void;
}) {
  const filled = isFilled(field);
  return (
    <label
      className={`group block rounded-xl border p-3 transition focus-within:border-indigo-300 focus-within:shadow-[0_0_0_3px_rgba(99,102,241,0.12)] ${
        filled ? "border-slate-200 bg-white" : "border-amber-200 bg-amber-50/40"
      }`}
    >
      <div className="mb-2 flex items-center gap-2">
        {filled ? (
          <CircleCheck size={14} className="shrink-0 text-emerald-500" />
        ) : (
          <CircleDashed size={14} className="shrink-0 text-amber-500" />
        )}
        <span className="flex-1 truncate text-[13px] font-medium text-slate-800">{prettify(field.field_key)}</span>
        {filled &&
          (field.filled_by ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-1.5 py-0.5 text-[10px] font-medium text-violet-700">
              <Sparkles size={10} /> AI
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
              <UserRound size={10} /> Manual
            </span>
          ))}
        {field.is_required && !filled && (
          <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">Required</span>
        )}
      </div>
      <input
        name={field.field_key}
        value={field.value}
        placeholder={`Enter ${prettify(field.field_key).toLowerCase()}`}
        onFocus={() => onFocusField(field.field_key)}
        onBlur={() => onFocusField(null)}
        onChange={(e) => onChange(field.field_key, e.target.value)}
        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400"
      />
    </label>
  );
}

function ProgressRing({ value }: { value: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-11 w-11 shrink-0">
      <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" stroke="#e2e8f0" strokeWidth="4" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke={value === 100 ? "#10b981" : "#6366f1"}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (value / 100) * c}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold text-slate-700">
        {value}%
      </span>
    </div>
  );
}

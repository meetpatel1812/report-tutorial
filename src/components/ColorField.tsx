import { useEffect, useState } from "react";
import { isHexColor } from "@/lib/tour";

export function ColorField({ label, value, onChange }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <label className="block text-xs font-medium text-muted-foreground">
      {label}
      <span className="mt-1 flex items-center gap-2">
        <input type="color" aria-label={`${label} color picker`} value={value}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-md border bg-background p-1"
          onChange={(event) => onChange(event.target.value)} />
        <input aria-label={`${label} hex`} value={draft} maxLength={7} spellCheck={false}
          className="min-w-0 flex-1 rounded-md border bg-background px-3 py-2 font-mono text-sm uppercase text-foreground"
          onChange={(event) => {
            const next = event.target.value;
            setDraft(next);
            const normalized = next.startsWith("#") ? next : `#${next}`;
            if (isHexColor(normalized)) onChange(normalized);
          }}
          onBlur={() => { if (!isHexColor(draft.startsWith("#") ? draft : `#${draft}`)) setDraft(value); }} />
      </span>
    </label>
  );
}

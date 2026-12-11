import { useRef } from "react";
import { List, ListOrdered, Pilcrow } from "lucide-react";
import { Button } from "@/components/ui/button";

type Format = "bullets" | "numbers" | "paragraph";
const prefix = /^\s*(?:[-•]|\d+[.)])\s+/;

export function DescriptionEditor({ index, value, onChange }: {
  index: number;
  value: string;
  onChange: (value: string) => void;
}) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const apply = (format: Format) => {
    const input = textarea.current;
    const start = input?.selectionStart ?? 0;
    const end = input?.selectionEnd ?? value.length;
    const lineStart = value.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
    const nextBreak = value.indexOf("\n", end);
    const lineEnd = nextBreak === -1 ? value.length : nextBreak;
    const selected = value.slice(lineStart, lineEnd);
    const lines = selected.split("\n").map((line) => line.replace(prefix, ""));
    const replacement = lines.map((line, i) => {
      if (format === "bullets") return `- ${line}`;
      if (format === "numbers") return `${i + 1}. ${line}`;
      return line;
    }).join("\n");
    onChange(value.slice(0, lineStart) + replacement + value.slice(lineEnd));
    requestAnimationFrame(() => {
      textarea.current?.focus();
      textarea.current?.setSelectionRange(lineStart, lineStart + replacement.length);
    });
  };
  return (
    <div>
      <div className="mb-1 flex flex-wrap items-center gap-1">
        <span className="mr-auto text-xs text-muted-foreground">Description format</span>
        <Button type="button" variant="outline" size="sm" aria-label={`Step ${index + 1} bullet list`}
          title="Bullet list" onMouseDown={(event) => event.preventDefault()} onClick={() => apply("bullets")}>
          <List />Bullets
        </Button>
        <Button type="button" variant="outline" size="sm" aria-label={`Step ${index + 1} numbered list`}
          title="Numbered list" onMouseDown={(event) => event.preventDefault()} onClick={() => apply("numbers")}>
          <ListOrdered />Numbers
        </Button>
        <Button type="button" variant="outline" size="icon" aria-label={`Step ${index + 1} paragraph`}
          title="Paragraph" onMouseDown={(event) => event.preventDefault()} onClick={() => apply("paragraph")}>
          <Pilcrow />
        </Button>
      </div>
      <textarea ref={textarea} aria-label={`Step ${index + 1} text`} rows={4}
        className="w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground"
        value={value} onChange={(event) => onChange(event.target.value)} placeholder="What is this visual about?" />
      <p className="mt-1 text-xs text-muted-foreground">Select one or more lines, then choose bullets, numbers, or paragraph.</p>
    </div>
  );
}

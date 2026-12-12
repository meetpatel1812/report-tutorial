import { clamp, parseDescription } from "@/lib/tour";

export function TourDescription({ text, size = null }: { text: string; size?: number | null }) {
  return (
    <div className="mt-2 space-y-2 text-sm font-medium text-tour-foreground" style={size ? { fontSize: clamp(size, 10, 64) } : undefined}>
      {parseDescription(text).map((block, index) => {
        if (block.type === "paragraph") {
          return <p key={index} className="whitespace-pre-line">{block.lines.join("\n")}</p>;
        }
        const List = block.type === "bullets" ? "ul" : "ol";
        return (
          <List key={index} className={`space-y-1 pl-5 ${block.type === "bullets" ? "list-disc" : "list-decimal"}`}>
            {block.items.map((item, itemIndex) => <li key={itemIndex} className="pl-1">{item}</li>)}
          </List>
        );
      })}
    </div>
  );
}

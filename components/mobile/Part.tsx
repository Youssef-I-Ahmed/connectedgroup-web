import pages from "@/lib/generated/pages.json";
type P = { width: number; height: number; html: string };
const parts = (pages as unknown as { _parts: Record<string, P> })._parts;

// Renders a Figma fragment scaled to `w` (a CSS length in mobile units).
export default function Part({ name, w, className = "" }: { name: string; w: string; className?: string }) {
  const p = parts[name];
  return (
    <span
      className={`m-part ${className}`}
      aria-hidden="true"
      style={{
        ["--u" as string]: `calc(${w} / ${p.width})`,
        width: w,
        height: `calc(${w} * ${p.height / p.width})`,
      }}
      dangerouslySetInnerHTML={{ __html: p.html }}
    />
  );
}

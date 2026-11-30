import { cn } from "cn";

export function Progress({ value = 0, className }: { value?: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-gray-200", className)}>
      <div className="h-full bg-green-600 transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}

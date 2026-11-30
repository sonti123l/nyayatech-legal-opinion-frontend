export function OverflowContentTooltip({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p title={text} className={`max-w-[280px] truncate text-sm font-medium text-gray-900 ${className}`}>
      {text}
    </p>
  );
}

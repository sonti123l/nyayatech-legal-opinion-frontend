import { X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { ClearableSelectProps } from "~/lib/interfaces/draft/keywordsExtraction";

export function ClearableSelect({
  value,
  onValueChange,
  placeholder,
  children,
  className,
}: ClearableSelectProps) {
  const hasValue = !!value && value !== "All";
  
  return (
    <div className="relative">
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className={className}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>

        <SelectContent className="bg-white">{children}</SelectContent>
      </Select>

      {hasValue && (
        <button
          type="button"
          onClick={() => onValueChange("")}
          className="
            absolute right-8 top-1/2 -translate-y-1/2
            p-1 rounded-sm opacity-70 hover:opacity-100
            z-20
          "
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

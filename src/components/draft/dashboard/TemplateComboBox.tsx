import { useState } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "~/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandList,
  CommandItem,
  CommandEmpty,
  CommandGroup,
} from "~/components/ui/command";
import { Button } from "~/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
import { templateFieldFormatter } from "~/lib/constants/draftConstants";

export function TemplateComboBox({
  template,
  setTemplate,
  templateList,
  isLoading,
  isFetchingNextPage,
  loadMoreRef,
}: any) {
  const [open, setOpen] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState(template);

  const currentTemplate = templateList?.find(
    (t: any) =>
      t.id === template ||
      templateFieldFormatter(t.title) === templateFieldFormatter(template)
  );

  const displayLabel = currentTemplate?.title || "Select a template";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="
            w-[600px] h-12 bg-blue-50 border border-gray-200 text-black rounded-none
            flex items-center justify-between px-4
          "
        >
          <span className="truncate max-w-[85%] text-left">{displayLabel}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[550px] p-0 bg-white border border-gray-200 shadow-lg overflow-hidden"
        side="bottom"
        align="start"
      >
        <Command>
          <CommandInput placeholder="Search templates..." className="h-9" />

          <CommandList className="max-h-[250px] overflow-y-auto">
            {/* Initial Loading */}
            {isLoading && (
              <div className="p-3 space-y-2">
                <Skeleton className="h-4 w-[220px]" />
                <Skeleton className="h-4 w-[180px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            )}

            {/* Template Records */}
            {templateList && templateList.length > 0 ? (
              <CommandGroup>
                {templateList.map((t: any) => (
                  <CommandItem
                    key={t.id}
                    value={t.id}
                    onSelect={(currentValue) => {
                      setTemplate(currentValue);
                      setSelectedLabel(t.id);
                      setOpen(false);
                    }}
                    className="flex items-center space-x-2"
                  >
                    <Check
                      className={cn(
                        "h-4 w-4 shrink-0",
                        selectedLabel === t.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <span className="truncate max-w-[480px]">{t.title}</span>
                  </CommandItem>
                ))}

                {/* Infinite Loader Trigger */}
                <div ref={loadMoreRef} className="h-10 w-full" />

                {/* Fetch Next Page Loader */}
                {isFetchingNextPage && (
                  <div className="py-2 text-center text-sm text-gray-500">
                    Loading more…
                  </div>
                )}
              </CommandGroup>
            ) : (
              !isLoading && <CommandEmpty>No templates available</CommandEmpty>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

import { X, ChevronsUpDown, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";

export function TagsSelect({ tags, setTags, tagsListData, tagsDisable }: any) {
  const [open, setOpen] = useState(false);

  const toggleTag = (id: number) => {
    setTags((prev: number[]) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const removeTag = (id: number) => {
    setTags((prev: number[]) => prev.filter((t) => t !== id));
  };

  const removeAll = () => setTags([]);

  const selectAll = () => {
    const allIds = tagsListData?.tags?.map((t: any) => t.id) || [];
    setTags(allIds);
  };

  const allSelected =
    tagsListData?.tags?.length > 0 &&
    tags.length === tagsListData?.tags?.length;

  const tagObjects = tags
    .map((id: number) => tagsListData?.tags?.find((t: any) => t.id === id))
    .filter(Boolean);

  const visibleTags = tagObjects.slice(0, 3);
  const hiddenTags = tagObjects.slice(3);

  return (
    <TooltipProvider>
      <div className="space-y-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              disabled={tagsDisable}
              className="w-[600px] min-h-12 bg-blue-50 border border-gray-200 text-black rounded-none 
          flex items-center justify-between px-4"
            >
              <div
                className="flex gap-2 max-w-[600px] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {visibleTags.length === 0 && (
                  <span className="text-gray-400">Select Tags</span>
                )}

                {visibleTags.map((tag: any) => (
                  <div
                    key={tag.id}
                    className="flex items-center gap-1 bg-gray-200 px-2 py-1 text-sm rounded-none"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="truncate max-w-[120px]">{tag.title}</span>

                    <button
                      type="button"
                      className="p-1 cursor-pointer pointer-events-auto"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeTag(tag.id);
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}

                {hiddenTags.length > 0 && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        className="bg-gray-300 px-2 py-1 text-sm cursor-pointer rounded-none"
                        onClick={(e) => e.stopPropagation()}
                      >
                        +{hiddenTags.length}
                      </div>
                    </TooltipTrigger>

                    <TooltipContent className="bg-white text-black rounded-xl shadow-md p-3 ">
                      <div className="space-y-2 h-max-content max-h-[200px] overflow-y-auto scrollbar-hide">
                        {hiddenTags.map((tag: any) => (
                          <div
                            key={tag.id}
                            className="flex justify-between items-center bg-gray-100 text-gray-800 rounded-full px-3 py-1 text-sm"
                          >
                            {tag.title}
                            <button
                              type="button"
                              className="p-1 cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeTag(tag.id);
                              }}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
              {tags.length > 0 ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeAll();
                  }}
                >
                  <X />
                </button>
              ) : (
                <ChevronsUpDown className="h-4 w-4 opacity-50" />
              )}
            </Button>
          </PopoverTrigger>

          <PopoverContent className="w-[550px] h-[300px] p-0 bg-white border border-gray-200 rounded-none">
            <Command>
              <CommandInput placeholder="Search tags..." />

              <CommandList>
                <CommandEmpty>No tags found.</CommandEmpty>

                <CommandGroup
                  heading={<span className="text-sm">Available Tags</span>}
                >
                  {tagsListData?.tags?.map((eachTag: any) => (
                    <CommandItem
                      key={eachTag.id}
                      onSelect={() => toggleTag(eachTag.id)}
                      className="cursor-pointer"
                    >
                      <div className="mr-2 h-4 w-4  rounded-sm flex items-center justify-center">
                        {tags.includes(eachTag.id) && (
                          <Check className="h-3 w-3" />
                        )}
                      </div>
                      {eachTag.title}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </TooltipProvider>
  );
}

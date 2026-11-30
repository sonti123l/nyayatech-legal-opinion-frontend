import { useState } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "~/components/ui/popover";
import { Button } from "~/components/ui/button";
import {
  Command,
  CommandInput,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "~/components/ui/command";
import { ChevronsUpDown, Check, Loader, X } from "lucide-react";
import { cn } from "~/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addCategory } from "~/http/services/template";
import { toast } from "sonner";
import { OverflowContentTooltip } from "~/components/core/OverflowContentTooltip";

export default function CategoryComboBox({
  categories,
  draftType,
  setDraftType,
  categoryDisable,
  classname,
  id,
  selectedCase,
  clearError,
}: any) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const [value, setValue] = useState(draftType || "");
  const [searchValue, setSearchValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [addedCategory, setAddedCategory] = useState("");
  const [categoryTitle, setCategoryTitle] = useState("");

  const addCategoryMutation = useMutation({
    mutationKey: ["add-category"],
    mutationFn: async (payload: { title: string }) => {
      const res = await addCategory(payload);
      return res?.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["categories-drop-down"] });
      setSearchValue("");
      setValue(data.data.category.id);
      setDraftType(data.data.category.id);

      clearError?.("category_id");
      setOpen(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleAddNewCategory = (title: string) => {
    const payload = {
      title: title.trim(),
    };
    setAddedCategory(title);

    addCategoryMutation.mutate(payload);
  };

  const handleCategorySelect = (categoryId: string, title: string) => {
    if (id) {
      setValue(categoryId);
      setCategoryTitle(title);
      setDraftType(categoryId);
      setOpen(false);
    } else {
      setValue(categoryId);
      setCategoryTitle(title);
      setDraftType(categoryId);
      setOpen(false);
      clearError("category_id");
    }
  };

  const removeCategory = () => {
    setValue("");
    setDraftType("")
    setCategoryTitle("");
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={categoryDisable}
          className={`w-[600px] ${classname} bg-blue-50 border border-gray-200 text-black rounded-none flex items-center justify-between px-4 overflow-x-auto`}
        >
          {categoryTitle.length > 60 ? (
            <OverflowContentTooltip text={categoryTitle} />
          ) : (
            <span>
              {value
                ? categories.find((cat: any) => cat.id === value)?.title
                : "Select Category"}
            </span>
          )}
          {
            categoryTitle ? (
              <button onClick={() => removeCategory()}>
                <X/>
              </button>
            ) : (
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
            )
          }

        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[550px] p-0 bg-white border border-gray-200 shadow-lg overflow-hidden"
        side="bottom"
        align="start"
      >
        <Command>
          <CommandInput
            placeholder="Search category..."
            className="h-9"
            onValueChange={(val) =>
              setSearchValue(val.charAt(0).toUpperCase() + val.slice(1))
            }
          />

          {isLoading ? (
            <div className="h-full flex justify-center items-center p-4">
              <Loader className="animate-spin" />
            </div>
          ) : (
            <CommandList className="max-h-[220px] overflow-y-auto">
              {!id &&
                !selectedCase &&
                searchValue.trim() !== "" &&
                !categories?.some(
                  (cat: any) =>
                    cat.title.trim().toLowerCase() ===
                    searchValue.trim().toLowerCase()
                ) && (
                  <CommandItem
                    value={searchValue}
                    className="bg-green-50 text-black cursor-pointer"
                    onSelect={() => handleAddNewCategory(searchValue)}
                  >
                    Add <span className="font-semibold">"{searchValue.trim()}"</span>
                  </CommandItem>
                )}

              <CommandGroup>
                {categories?.map((cat: any) => (
                  <CommandItem
                    key={cat.id}
                    value={cat.title}
                    onSelect={() => handleCategorySelect(cat.id, cat.title)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === cat.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {cat.title}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}

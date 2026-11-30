import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { FileEditIcon, Trash } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { OverflowContentTooltip } from "~/components/core/OverflowContentTooltip";
import RenameTemplateTitleIcon from "~/components/icons/draft-icons/rename-title-icon";
import TagsIcon from "~/components/icons/draft-icons/tags-icon";
import VerticalDots from "~/components/icons/draft-icons/three-dots-icon";
import { Button } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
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
import { deleteTemplate, PreviewTemplateAPI } from "~/http/services/template";
import { formatValue } from "~/lib/helpers/formatHelperForNames";
import { RenameTemplateDialog } from "./RenameTemplateDialog";

export default function TemplatePreviewCard({
  template,
}: {
  template: any;
  key: number;
}) {
  const [errors, setErrors] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [menuTrigger, setMenuTrigger] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [renameDialogTrigger, setRenameDialogTrigger] = useState(false);

  const { mutate: mutateDownloadFile } = useMutation({
    mutationFn: async (file_key: string) => {
      const response = await PreviewTemplateAPI({ file_key: file_key });
      return response.data.data.download_url;
    },
    onSuccess: (url: string) => {
      setErrors("");
      window.open(url, "_blank");
    },
    onError: (err: unknown) => {
      setErrors(err instanceof Error ? err.message : "Failed to load preview");
    },
  });

  const { mutateAsync: deleteTemplateMutation } = useMutation({
    mutationKey: ["delete-template"],
    mutationFn: async (id: string) => {
      const response = await deleteTemplate(id);
      return response;
    },
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["getTemplates"] });
    },
  });

  const handleDeleteTemplate = (id: string, name: string) => {
    toast.promise(deleteTemplateMutation(id), {
      loading: `Deleting template "${name}"...`,
      success: `Template "${name}" has been deleted.`,
      error: `Failed to delete template "${name}". Please try again.`,
    });
  };

  const handleRenameTemplate = (name: string) => {
    setTemplateName(name);

    setRenameDialogTrigger(true);
  };
  return (
    <div>
      <Card
        key={template.id}
        className="rounded-none border-1 shadow-none overflow-hidden hover:shadow-md transition-shadow duration-200 flex flex-col h-full"
      >
        <div className="h-9 flex justify-between items-center px-3">
          <span className="text-xs">
            {template.created_at
              ? new Date(template.created_at).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })
              : "N/A"}
          </span>

          <div className="flex items-center gap-2">
            {template.template_tags.length > 0 && (
              <TooltipProvider delayDuration={100}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center cursor-pointer">
                      <TagsIcon />
                      <span className="ml-1 text-xs">
                        +{template.template_tags?.length}
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent
                    side="top"
                    align="start"
                    className="bg-white text-gray-800 text-xs rounded py-2 shadow-lg max-w-[200px] max-h-[200px] overflow-y-auto flex flex-row flex-wrap scrollbar-hide"
                  >
                    {template.template_tags?.map((tag: any, idx: number) => (
                      <div
                        key={idx}
                        className="bg-gray-100 border border-gray-300 text-gray-700 px-2 py-1 mb-1 rounded-full text-xs"
                      >
                        {tag.title}
                      </div>
                    ))}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}

            <Popover open={menuTrigger} onOpenChange={setMenuTrigger}>
              <PopoverTrigger asChild>
                <button className="p-1 rounded-md hover:bg-gray-100">
                  <VerticalDots className="w-4 h-4" />
                </button>
              </PopoverTrigger>

              <PopoverContent
                className="w-32 bg-white border border-gray-200 rounded-md shadow-md p-1"
                side="bottom"
                sideOffset={-3}
              >
                <div className="flex flex-col">
                  <Button
                    onClick={() =>
                      navigate({ to: `/templates/preview/${template.id}` })
                    }
                    className="w-full flex justify-start items-center gap-2 px-2 py-1 text-sm hover:bg-gray-100 rounded h-[30px]"
                  >
                    <FileEditIcon />
                    Edit
                  </Button>
                  <button
                    className="w-full text-left flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-gray-100 rounded"
                    onClick={() => handleRenameTemplate(template.title)}
                  >
                    <RenameTemplateTitleIcon className="w-4 h-4" />
                    Rename
                  </button>

                  <button
                    onClick={() =>
                      handleDeleteTemplate(template.id, template.title)
                    }
                    className="w-full text-left flex items-center gap-2 px-2 py-1.5 text-sm text-red-500 hover:bg-red-100 rounded"
                  >
                    <Trash className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div>
          <div className="relative h-48 overflow-hidden group">
            {template.cover_page ? (
              <div className="relative group flex h-48 w-full overflow-hidden justify-center items-center bg-gray-100">
                <img
                  src={template.cover_page}
                  className="w-fit h-full object-cover border-none"
                />
              </div>
            ) : (
              <div className="flex justify-center items-center h-full bg-gray-100">
                <p>{formatValue(template.title)}</p>
              </div>
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-[#00000070] bg-opacity-90 text-white text-base font-semibold opacity-0 group-hover:opacity-100 transition-opacity cover">
              <Button
                className="border-1 rounded-none cursor-pointer"
                onClick={() => mutateDownloadFile(template.template_object_key)}
              >
                Preview
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-4 pt-3 text-xs text-gray-500">
          <span className="text-gray-700 text-xs">
            <OverflowContentTooltip text={template.category?.title} />
          </span>
        </div>

        <div className="px-4 pb-2">
          <p className="font-semibold text-sm text-gray-900">
            <div className="text-xs 2xl:text-sm 3xl:!text-base font-semibold leading-tight flex items-center justify-center">
              <OverflowContentTooltip
                text={formatValue(template.title)}
                classname="font-semibold text-sm"
              />
            </div>
          </p>
        </div>
      </Card>
      {
        <RenameTemplateDialog
          open={renameDialogTrigger}
          setOpen={setRenameDialogTrigger}
          currentName={templateName}
          onSave={setTemplateName}
          templateId={template.id}
        />
      }
    </div>
  );
}

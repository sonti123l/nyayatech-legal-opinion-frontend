import { Progress } from "~/components/ui/progress";
import { formatDate } from "~/lib/helpers/formatDate";
import { FileText, Trash, Calendar } from "lucide-react";
import { Button } from "~/components/ui/button";
import { OverflowContentTooltip } from "~/components/core/OverflowContentTooltip";
import DraftCompleted from "~/components/icons/draft-icons/draft-completed";
import DraftInReview from "~/components/icons/draft-icons/draft-in-review";
import VerticalDots from "~/components/icons/draft-icons/three-dots-icon";
import { Card, CardContent } from "~/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteDraft } from "~/http/services/draft-generation";

export default function DraftDisplayCard({ draft }: any) {
  const router = useRouter();
  const [menuTrigger, setMenuTrigger] = useState(false);
  const queryClient = useQueryClient();

  const { mutateAsync: deleteDraftMutation } = useMutation({
    mutationKey: ["delete-template"],
    mutationFn: async (id: string) => {
      const response = await deleteDraft(id);
      return response;
    },
    onSuccess() {
      setMenuTrigger(false);
      queryClient.invalidateQueries({ queryKey: ["drafts"] });
    },
  });

  const handleDeleteDraft = (id: string, name: string) => {
    toast.promise(deleteDraftMutation(id), {
      loading: `Deleting draft "${name}"...`,
      success: `Draft "${name}" has been deleted.`,
      error: `Failed to delete draft "${name}". Please try again.`,
    });
  };

  return (
    <Card
      key={draft.id}
      className="rounded-none border border-[#DBDBDB] flex flex-col h-full"
    >
      <CardContent className="p-4 ">
        <div className="flex items-start justify-between w-full gap-4">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="bg-gray-100 p-2 rounded-lg shrink-0">
              <FileText className="w-5 h-5 text-gray-700" />
            </div>

            <div className="flex flex-col min-w-0">
              <div className="font-semibold text-xs sm:text-sm leading-tight truncate cursor-pointer">
                <OverflowContentTooltip
                  text={draft?.title}
                  classname="text-sm"
                />
              </div>

              <div className="!text-xs 2xl:text-sm text-gray-500">
                Case: {draft?.temp_id || "N/A"}
              </div>
            </div>
          </div>

          <span
            className={`text-xs sm:text-sm px-2 py-1 rounded-full flex items-center gap-2 shrink-0
 bg-gray-100 text-gray-700 border border-gray-200`}
          >
            {draft?.status === "COMPLETED" ? (
              <DraftCompleted className="w-3 h-3" />
            ) : (
              <DraftInReview className="w-3 h-3 text-gray-700" />
            )}
            {draft?.status === "COMPLETED" ? "Completed" : "In Review"}
          </span>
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
                <button
                  onClick={() => handleDeleteDraft(draft.id, draft?.title)}
                  className="w-full text-left flex items-center gap-2 px-2 py-1.5 text-sm text-red-500 hover:bg-red-100 rounded"
                >
                  <Trash className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="mt-4">
          <p className="text-xs 2xl:text-xs 3xl:!text-sm text-gray-600 mb-1">
            Fields completed
          </p>

          <div className="flex items-center justify-between">
            <Progress
              value={draft.filled_percentage}
              className="w-60 h-2 border border-gray-200 flex-1"
            />
            <span className="text-xs font-medium text-gray-800 ml-2 whitespace-nowrap">
              {draft.filled_percentage}%
            </span>
          </div>
        </div>

        <div className="border-t border-gray-200 mt-2" />
        <div className="flex justify-between items-center text-xs 2xl:text-sm 3xl:!text-sm text-gray-600 mt-2 ">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              Created on{" "}
              {draft.created_at ? formatDate(draft.created_at) : "--"}
            </span>
          </div>
          <Button
            className="text-xs border border-gray-300 w-12 h-6.5 py-1 rounded-none  hover:bg-gray-50"
            onClick={() =>
              router.navigate({
                to: `/drafts/${draft?.document_id}/`,
                search: { fields: draft?.id },
              })
            }
          >
            Open
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

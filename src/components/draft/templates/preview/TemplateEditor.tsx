import { useState } from "react";
import { useDraft } from "~/hooks/use-draft";
import { Button } from "~/components/ui/button";
import TemplateHtmlViewerEditor from "./TemplateHtmlEditor";
import BackArrow from "~/components/icons/back-arrow";
import { SaveIcon } from "lucide-react";
import { useParams, useRouter } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { saveTemplate } from "~/http/services/template";
import { toast } from "sonner";
import { formatValue } from "~/lib/helpers/formatHelperForNames";
import TemplateFields from "../templateFields/TemplateFields";
import FieldSkeleton from "../../dashboard/FilledsSkeleton";
import TemplateHeaderSkeleton from "../../dashboard/TemplateHeaderSkeleton";

export default function TemplateEditor() {
  const queryClient = useQueryClient();
  const { keywordsExtracted, templateTitle, editorBlocks, loader } = useDraft();
  const { tempId } = useParams({ strict: false });
  const [triggerSave, setTriggerSave] = useState(false);

  const router = useRouter();
  const [selectedField, setSelectedField] = useState<string | null>(null);

  const { mutateAsync: saveTemplateMutation, isPending: saving } = useMutation({
    mutationKey: ["save-template"],
    mutationFn: async (payload: any) => {
      const response = await saveTemplate(String(tempId), payload);
      return response;
    },
    onSuccess: () => {
      setTriggerSave(false);
      queryClient.invalidateQueries({ queryKey: ["template-preview"] });
    },
    onError(error) {
      toast.error(error?.message);
    },
  });


  const handleApplyChanges = async () => {
    const fieldValues: Record<string, string> = {};

    const payload = {
      fields: keywordsExtracted,
      editor_blocks: editorBlocks,
    };

    toast.promise(saveTemplateMutation(payload), {
      loading: "Saving template and fields…",
      success: "Template and fields saved successfully.",
      error: "Unable to save template and fields.",
    });

    window.dispatchEvent(
      new CustomEvent("applyFields", { detail: fieldValues })
    );

    return;
  };

  const handleBack = () => {
    router.navigate({ to: "/templates" });
  };

  return (
    <div className="h-full bg-white flex flex-col rounded-none w-full overflow-hidden ">
      {loader ? (
        <TemplateHeaderSkeleton />
      ) : (
        <div className="flex border border-gray-300 border-b-0 px-2 py-2 items-center justify-between">
          <div className="flex justify-center items-center">
            <Button
              onClick={handleBack}
              className="mr-2 border-none bg-transparent"
            >
              <BackArrow />
            </Button>
            <p className="text-lg font-semibold">
              {formatValue(templateTitle)}
            </p>
          </div>

          <Button
            className="rounded-none border bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => setTriggerSave(true)}
            disabled={saving}
          >
            <SaveIcon className="w-5 h-5" />
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      )}

      <div className="w-full border border-gray-200" />
      <div className="flex w-full h-[calc(100vh-128px)] gap-4 pt-1">
        <div className="bg-white rounded-none border border-gray-300 shadow-sm p-2 w-[400px] h-full">
          {loader ? (
            <FieldSkeleton />
          ) : (
            <div className="flex flex-col mb-4">
              <p className="font-semibold text-gray-900 text-base mb-1 flex gap-2 justify-start items-center pl-1">
                Template Fields:
                <p className="text-red-400">{keywordsExtracted.length}</p>
              </p>

              <div className="overflow-y-auto h-[calc(100vh-180px)] mt-2">
                <TemplateFields
                  FieldsToGet={keywordsExtracted}
                  handleApplyChanges={handleApplyChanges}
                  onFieldFocus={setSelectedField}
                  saveTriggered={triggerSave}
                />
              </div>
            </div>
          )}
        </div>
        <div className="flex w-full gap-2">
          <div className="flex flex-col w-full h-full bg-white rounded-none border border-gray-300 shadow-sm">
            <div className="h-full overflow-y-auto p-8 bg-white flex items-center justify-start">
              <TemplateHtmlViewerEditor focusedField={selectedField} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

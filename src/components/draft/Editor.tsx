import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useDraft } from "~/hooks/use-draft";
import DraftDownloadIcon from "../icons/draft-icons/draft-download-icon";
import { Button } from "../ui/button";
import HtmlViewerEditor from "./EditorJs";
import FilledFieldsComponent from "./dashboard/FilledFieldsComponent";
import { SaveAllIcon, X } from "lucide-react";
import MissingFields from "./dashboard/MissingFields";
import BackArrow from "../icons/back-arrow";
import { Progress } from "../ui/progress";
import { getFieldGroups } from "~/lib/helpers/keyFieldsHelper";
import DraftVersions from "./drafts/DraftVersions";
import EditorJS from "@editorjs/editorjs";
import DateSkeleton from "./dashboard/DateSkeleton";
import {
  STATIC_DRAFT_META,
  STATIC_FIELDS,
  STATIC_VERSIONS,
} from "~/data/staticDraft";

export default function Editor() {
  const { draftGeneratedDate, loader, setFieldsDataForEditor } = useDraft();
  const editorRef = useRef<EditorJS | null>(null);
  const router = useRouter();

  const [fieldsData, setFieldsData] = useState<any[]>(STATIC_FIELDS);
  const [filledFields, setFilledFields] = useState<any>([]);
  const [missingFields, setMissingFields] = useState<any>([]);
  const [showMissingFields, setShowMissingFields] = useState(false);
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [showHistorySidebar, setShowHistorySidebar] = useState(false);

  // Recompute filled / missing groups whenever the local field data changes.
  useEffect(() => {
    const {
      filledFieldsRemoveDuplicates,
      missingFieldsRemoveDuplicates,
    } = getFieldGroups({ data: { fields_data: fieldsData } });

    setFieldsDataForEditor(fieldsData);
    setFilledFields(filledFieldsRemoveDuplicates);
    setMissingFields(missingFieldsRemoveDuplicates);
  }, [fieldsData]);

  const totalFields = fieldsData.length;
  const completedFields = totalFields - missingFields.length;
  const filledPercentage = totalFields
    ? Math.round((completedFields / totalFields) * 100)
    : 0;

  const handleApplyChanges = () => {
    const inputs = document.querySelectorAll<HTMLInputElement>(
      ".missing-field-input"
    );
    const updated = fieldsData.map((f) => ({ ...f }));
    const fieldValues: Record<string, string> = {};

    inputs.forEach((input) => {
      const value = input.value.trim();
      fieldValues[input.name] = value;
      const existing = updated.find((f) => f.field_key === input.name);
      if (existing) existing.value = value;
    });

    window.dispatchEvent(
      new CustomEvent("applyFields", { detail: fieldValues })
    );
    setFieldsData(updated);
  };

  const handleSaveDraft = () => {
    handleApplyChanges();
    toast.success("Draft saved (static preview — not sent to a server)");
  };

  const handleDownloadDraft = () => {
    toast.info("Download is not available in the static preview");
  };

  return (
    <div className="h-full bg-white flex flex-col rounded-none w-full overflow-hidden ">
      <div className="flex border border-gray-300 border-b-0 px-2 py-2 items-center">
        <Button
          onClick={() => router.navigate({ to: `/drafts` })}
          className="mr-2 border-none bg-transparent"
        >
          <BackArrow />
        </Button>
        <div className="flex flex-row justify-between w-full items-center">
          <div className="flex flex-col gap-1">
            <h1 className="text-lg font-semibold text-gray-900">
              {STATIC_DRAFT_META.title.toUpperCase()}
            </h1>
            <div className="flex flex-row  text-sm text-gray-800">
              <span className="font-medium">Case:</span>
              <span className="bg-gray-200 px-1 ">
                {STATIC_DRAFT_META.temp_id}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setShowHistorySidebar((s) => !s)}
              className="flex items-center gap-2 h-9 bg-white border hover:bg-gray-50 text-gray-700 rounded-none shadow-sm px-4 py-2"
            >
              Version History
            </Button>
            <Button
              variant="ghost"
              onClick={handleDownloadDraft}
              className="flex items-center gap-2 h-9 bg-white border hover:bg-gray-50 text-gray-700 rounded-none shadow-sm px-4 py-2"
            >
              <DraftDownloadIcon />
              Download Draft
            </Button>
            <Button
              variant="ghost"
              onClick={handleSaveDraft}
              className="flex items-center gap-2 h-9 bg-blue-600 hover:bg-blue-700 text-white rounded-none shadow-sm px-4 py-2"
            >
              <SaveAllIcon />
              Save Draft
            </Button>
          </div>
        </div>
      </div>

      <div className="w-full border border-gray-200" />
      <div className="flex w-full h-[calc(100vh-128px)] gap-4 pt-1">
        <div className="bg-white rounded-none border border-gray-300 shadow-sm p-2 w-[400px] h-full">
          <div className="flex flex-col mb-4">
            <h3 className="font-semibold text-gray-900 text-base mb-1">
              Draft Fields
            </h3>
            <div className="text-sm flex gap-1 items-center">
              <span className="text-green-600">{completedFields}</span>
              <span className="mx-1">of</span>
              <span className="text-red-600">{totalFields}</span>
              <span className="ml-1">Fields Completed</span>
            </div>
            <div className="flex items-center gap-4 mt-2">
              <Progress
                value={filledPercentage}
                className="w-60 h-2 border border-gray-300 rounded"
              />
              <span className="text-sm font-medium">{filledPercentage}%</span>
            </div>
          </div>
          <div className="flex gap-2 mb-4">
            {missingFields?.length > 0 && (
              <Button
                onClick={() => setShowMissingFields(true)}
                className={`flex-1 px-3 py-2 h-9 ${
                  showMissingFields
                    ? "bg-red-600 text-white"
                    : "bg-gray-200 text-gray-700"
                } rounded-none shadow-sm border`}
              >
                Missing Fields
              </Button>
            )}

            <Button
              onClick={() => setShowMissingFields(false)}
              className={`flex-1 px-3 py-2 h-9 ${
                !showMissingFields
                  ? "bg-green-600 text-white"
                  : "bg-gray-200 text-gray-700"
              } rounded-none shadow-sm border`}
            >
              Applied Fields
            </Button>
          </div>
          <div className="overflow-y-auto h-[calc(100vh-290px)]">
            {showMissingFields ? (
              <MissingFields
                missingFieldsToGet={missingFields}
                handleApplyChanges={handleApplyChanges}
                onFieldFocus={setSelectedField}
                loader={false}
                isError={false}
                error={null}
                missingFieldsTrigger={false}
              />
            ) : (
              <FilledFieldsComponent
                filledFieldsToGet={filledFields}
                handleApplyChanges={handleApplyChanges}
                onFieldFocus={setSelectedField}
                loader={false}
                filledFieldsTrigger={false}
              />
            )}
          </div>
        </div>
        <div className="flex w-full gap-2">
          <div className="flex min-w-0 flex-col w-full h-full bg-white rounded-none border border-gray-300 shadow-sm overflow-hidden">
            <div className="w-full h-[42px] shrink-0 border-b border-gray-200 flex items-center gap-2 px-4 bg-white text-xs text-gray-500">
              {loader ? (
                <DateSkeleton />
              ) : (
                <>
                  <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  <span>
                    Generated{" "}
                    {draftGeneratedDate
                      ? new Date(draftGeneratedDate).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "N/A"}
                  </span>
                </>
              )}
            </div>
            <div className="flex-1 min-h-0">
              <HtmlViewerEditor
                key={"default"}
                focusedField={selectedField}
                editorRef={editorRef}
              />
            </div>
          </div>
          {showHistorySidebar && (
            <div className="shrink-0">
              <div className="bg-white flex-shrink-0 overflow-y-auto border border-gray-200 h-full shadow-sm rounded-none flex flex-col">
                <div className="flex justify-between items-center px-4 py-2 border border-gray-200 rounded-none bg-white">
                  <span className="font-normal text-gray-900 text-lg tracking-tight">
                    Version History
                  </span>
                  <Button
                    variant="ghost"
                    className="text-gray-600 hover:text-black hover:bg-gray-100 rounded-full h-8 w-8 p-0"
                    onClick={() => setShowHistorySidebar(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-col px-3 py-3 gap-2 overflow-y-auto h-full">
                  <DraftVersions
                    versions={STATIC_VERSIONS}
                    isFetchingNextPage={false}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

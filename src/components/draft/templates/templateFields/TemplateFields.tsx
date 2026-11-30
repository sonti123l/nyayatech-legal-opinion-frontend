import { Loader } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { Input } from "~/components/ui/input";
import { useDraft } from "~/hooks/use-draft";

export default function TemplateFields({
  FieldsToGet,
  handleApplyChanges,
  onFieldFocus,
  loader,
  saveTriggered,
}: {
  FieldsToGet: any;
  handleApplyChanges: () => void;
  onFieldFocus?: (fieldName: string | null) => void;
  loader?: any;
  isError?: any;
  error?: any;
  saveTriggered?: any;
}) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const { setKeyWordsExtracted, newFieldCreatedHighlighting } = useDraft();

  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleApplyAll = () => {
    if (!FieldsToGet || FieldsToGet.length === 0) {
      toast.info("No missing fields to apply.");
      return;
    }

    const fieldUpdates: Record<string, string> = {};
    FieldsToGet.forEach((field: any) => {
      const key = field.field_key.trim();
      const value = inputs[key.trim()] ?? "";
      fieldUpdates[key.trim()] = value.trim();
    });

    setKeyWordsExtracted(FieldsToGet);

    window.dispatchEvent(
      new CustomEvent("applyFields", { detail: fieldUpdates })
    );

    handleApplyChanges();
    setInputs({});
  };

  useEffect(() => {
    if (saveTriggered) {
      handleApplyAll();
    }
  }, [saveTriggered]);

  useEffect(() => {
    if (!newFieldCreatedHighlighting) return;

    const fieldKey = newFieldCreatedHighlighting.trim();
    const inputEl = inputRefs.current[fieldKey];

    if (inputEl) {
      setTimeout(() => {
        inputEl.focus();
        inputEl.scrollIntoView({ behavior: "smooth", block: "center" });

        onFieldFocus?.(fieldKey);
      }, 100);
    }
  }, [newFieldCreatedHighlighting, onFieldFocus]);

  return (
    <div className="rounded-none shadow-sm flex flex-col h-full w-full">
      <div className="flex-1 overflow-y-auto p-1 pr-2 space-y-2">
        {FieldsToGet?.length === 0 ? (
          <p className="text-sm text-center">No Fields Extracted</p>
        ) : loader ? (
          <div className="flex h-full items-center justify-center">
            <Loader className="animate-spin" />
          </div>
        ) : (
          FieldsToGet?.map((eachField: any, id: number) => {
            const key = eachField?.field_key.trim();
            const isNewField = newFieldCreatedHighlighting === key;
            
            return (
              <div
                key={id}
                className={`bg-white p-2 border shadow-sm rounded-none transition-all ${
                  isNewField
                    ? "ring-2 ring-blue-500 ring-offset-2 bg-blue-50"
                    : "border-gray-200"
                }`}
              >
                <div className="flex justify-between items-center">
                  <label className="block mb-2 text-sm font-medium">
                    {key
                      ?.toLowerCase()
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (c: string) => c.toUpperCase())}
                    {isNewField && (
                      <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-0.5 rounded">
                        New
                      </span>
                    )}
                  </label>
                </div>

                <Input
                  ref={(el) => (inputRefs.current[key] = el)}
                  name={key}
                  type="text"
                  placeholder={`Enter ${key?.toLowerCase().replace(/_/g, " ")}`}
                  value={inputs[key] ?? eachField?.value ?? ""}
                  onFocus={() => onFieldFocus?.(key)}
                  onBlur={() => onFieldFocus?.(null)}
                  readOnly={false}
                  onChange={(e) => {
                    const formattedValue = e.target.value;
                    setInputs((prev) => ({
                      ...prev,
                      [key]: formattedValue,
                    }));

                    window.dispatchEvent(
                      new CustomEvent("applyFields", {
                        detail: { [key]: formattedValue },
                      })
                    );
                  }}
                  className={`w-full rounded-none transition-all ${
                    isNewField
                      ? "border-blue-500 bg-blue-50 focus:ring-blue-400"
                      : "border-red-300 bg-red-50 focus:ring-red-400"
                  }`}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

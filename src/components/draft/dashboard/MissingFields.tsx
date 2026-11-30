import { Loader } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "~/components/ui/input";

export default function MissingFields({
  missingFieldsToGet,
  handleApplyChanges,
  onFieldFocus,
  loader,
  isError,
  error,
  missingFieldsTrigger,
}: {
  missingFieldsToGet: any;
  handleApplyChanges: () => void;
  onFieldFocus?: (fieldName: string | null) => void;
  loader: any;
  isError: any;
  error: any;
  missingFieldsTrigger: boolean;
}) {
  const [inputs, setInputs] = useState<Record<string, string>>({});

  if (isError) {
    toast.error(error.message);
  }

  const handleApplyAll = () => {
    if (!missingFieldsToGet || missingFieldsToGet.length === 0) {
      toast.info("No missing fields to apply.");
      return;
    }

    const fieldUpdates: Record<string, string> = {};
    missingFieldsToGet.forEach((field: any) => {
      const key = field.field_key;
      const value = inputs[key] ?? field.value ?? "";
      fieldUpdates[key] = value.trim();
    });

    window.dispatchEvent(
      new CustomEvent("applyFields", { detail: fieldUpdates })
    );

    handleApplyChanges();
    setInputs({});
  };

  useEffect(() => {
    if (missingFieldsTrigger) {
      handleApplyAll();
    }
  }, [missingFieldsTrigger]);
  return (
    <div className="bg-red-50 border border-red-200 rounded-none shadow-sm flex flex-col h-full w-full">
      <div className="flex-1 overflow-y-auto p-2 pr-2 space-y-4">
        {missingFieldsToGet?.length === 0 ? (
          <p className="text-sm text-red-700 text-center">
            All fields completed
          </p>
        ) : loader ? (
          <div className="flex h-full items-center justify-center">
            <Loader className="animate-spin" />
          </div>
        ) : (
          missingFieldsToGet?.map((eachField: any, id: number) => {
            const key = eachField.field_key;

            return (
              <div
                key={id}
                className="bg-white p-3 border border-red-100 shadow-sm rounded-none"
              >
                <label className="block mb-2 text-sm font-medium text-red-800">
                  {key
                    .toLowerCase()
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (c: string) => c.toUpperCase())}
                </label>

                <Input
                  name={key}
                  type="text"
                  placeholder={`Enter ${key.replace(/_/g, " ")}`}
                  value={inputs[key] ?? eachField.value ?? ""}
                  onFocus={() => onFieldFocus?.(key)}
                  onBlur={() => onFieldFocus?.(null)}
                  onChange={(e) => {
                    const formattedValue = e.target.value;
                    setInputs((prev) => ({ ...prev, [key]: formattedValue }));

                    window.dispatchEvent(
                      new CustomEvent("applyFields", {
                        detail: { [key]: formattedValue },
                      })
                    );
                  }}
                  className="missing-field-input w-full border border-red-300 bg-red-50 rounded-none focus:ring-red-400"
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

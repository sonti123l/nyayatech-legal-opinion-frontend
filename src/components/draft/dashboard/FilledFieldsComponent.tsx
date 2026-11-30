import { useEffect, useState } from "react";
import { Input } from "~/components/ui/input";
import { AiStarIcon } from "~/components/icons/draft-icons/ai-star-icon";
import { PeopleIcon } from "~/components/icons/draft-icons/people-icon";
import { toast } from "sonner";

export default function FilledFieldsComponent({
  filledFieldsToGet,
  onFieldFocus,
  handleApplyChanges,
  loader,
  filledFieldsTrigger,
}: {
  filledFieldsToGet: any;
  onFieldFocus?: (fieldName: string | null) => void;
  handleApplyChanges: () => void;
  loader: any;
  filledFieldsTrigger: boolean;
}) {
  const [fields, setFields] = useState(filledFieldsToGet || []);
  const [inputs, setInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    setFields(filledFieldsToGet);
  }, [filledFieldsToGet]);

  const handleChange = (key: string, value: string) => {
    setFields((prev: any[]) =>
      prev.map((f) => (f.field_key === key ? { ...f, value } : f))
    );

    window.dispatchEvent(
      new CustomEvent("applyFields", {
        detail: { [key]: value },
      })
    );
  };

  const handleApplyAll = () => {
    if (!filledFieldsToGet || filledFieldsToGet.length === 0) {
      toast.info("No missing fields to apply.");
      return;
    }

    const fieldUpdates: Record<string, string> = {};
    filledFieldsToGet.forEach((field: any) => {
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
    if (filledFieldsTrigger) {
      handleApplyAll();
    }
  }, [filledFieldsTrigger]);

  return (
    <div className="bg-green-200 border border-green-200 rounded-none shadow-sm h-[calc(100vh-295px)] overflow-y-auto">
      {fields?.length === 0 ? (
        <p className="text-sm text-green-700 text-center">
          No filled fields available
        </p>
      ) : (
        fields?.map((eachField: any, id: number) => {
          const key = eachField.field_key;

          return (
            <div
              key={id}
              className="flex flex-col gap-2 mb-2 border border-green-100 rounded-none p-2 m-2 bg-white"
            >
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-green-800">
                  {key
                    .toLowerCase()
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (c: string) => c.toUpperCase())}
                </label>
                <div className="flex items-center gap-1 text-green-700">
                  {eachField.filled_by ? (
                    <>
                      <div className="border border-green-300 rounded-full p-1 bg-green-100">
                        <AiStarIcon classname="w-3 h-3" />
                      </div>
                      <span className="text-xs font-medium">AI</span>
                    </>
                  ) : (
                    <>
                      <div className="border border-green-300 rounded-full p-1 bg-green-100">
                        <PeopleIcon />
                      </div>
                      <span className="text-xs font-medium">User</span>
                    </>
                  )}
                </div>
              </div>

              <Input
                name={key}
                type="text"
                placeholder={`Enter ${key.replace(/_/g, " ")}`}
                value={inputs[key] ?? eachField.value ?? ""}
                onFocus={() => onFieldFocus?.(key)}
                onBlur={() => onFieldFocus?.(null)}
                onChange={(e) => {
                  const formattedValue = e.target.value;
                  handleChange(key, formattedValue);
                  setInputs((prev) => ({ ...prev, [key]: formattedValue }));
                }}
                className="missing-field-input w-full border border-red-300 bg-red-50 rounded-none focus:ring-red-400"
              />
            </div>
          );
        })
      )}
    </div>
  );
}

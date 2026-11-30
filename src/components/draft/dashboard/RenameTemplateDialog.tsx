import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { renameTemplate } from "~/http/services/template";
import { Loader } from "lucide-react";

type Errors = {
  title: string;
};

export function RenameTemplateDialog({
  open,
  setOpen,
  currentName,
  onSave,
  templateId,
}: any) {
  const [value, setValue] = useState(currentName);
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<Errors>({ title: "" });

  const { mutate: renameTemplateMutation, isPending: renamingPending } =
    useMutation({
      mutationFn: async ({
        id,
        payload,
      }: {
        id: string;
        payload: { title: string };
      }) => {
        const response = await renameTemplate(id, payload);
        return response?.data;
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["getTemplates"] });
        setOpen(false);
        onSave(value);
        setErrors({ title: "" });
        setValue("");
      },
      onError: (error: any) => {
        if (error.status === 422) {
          setErrors(error.data.err_data);
        }
        setValue("");
      },
    });

  const clearError = (field: string) => {
    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  const handleSave = () => {
    const payload = {
      title: value.trim(),
    };
    renameTemplateMutation({ id: templateId, payload: payload });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="rounded-xl p-6 max-w-md bg-white">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Rename Template
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            <p>
              Enter a new name for your template{" "}
              <span className="font-bold">{currentName}</span>
            </p>
          </DialogDescription>
        </DialogHeader>

        {/* Input */}
        <Input
          value={value}
          onChange={(e) => {
            const val = e.target.value;
            setValue(val.charAt(0).toUpperCase() + val.slice(1));
            clearError("title");
          }}
          className=" text-sm p-3 rounded-none border border-gray-200"
          autoFocus
        />
        {errors?.title?.[0] && (
          <p className="text-red-500 text-sm">{errors?.title?.[0]}</p>
        )}

        {/* Buttons */}
        <DialogFooter className="flex justify-end mt-4">
          <Button
            onClick={() => {
              setOpen(false);
              setErrors({ title: "" });
              setValue("");
            }}
            className="w-28"
          >
            Cancel
          </Button>

          <Button
            onClick={handleSave}
            disabled={renamingPending}
            className="w-30 bg-black text-white rounded-none"
          >
            {renamingPending ? (
              <Loader className="animate-spin" />
            ) : (
              "Save changes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

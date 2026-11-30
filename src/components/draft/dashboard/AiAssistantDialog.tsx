import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { AI_ACTIONS, type AiRequestDetail } from "../EditorJsTools/AiAssistantTool";

type SubmitPayload = {
  action: string | null;
  text: string;
  blockId: string;
  range: Range | null;
};

export default function AiPromptDialog({ onSubmit }: { onSubmit: (data: SubmitPayload) => void }) {
  const [open, setOpen] = useState(false);
  const [original, setOriginal] = useState("");
  const [value, setValue] = useState("");
  const [detail, setDetail] = useState<AiRequestDetail | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const d = (e as CustomEvent<AiRequestDetail>).detail;
      setDetail(d);
      setOriginal(d.text);
      setValue(d.text);
      setOpen(true);
    };
    window.addEventListener("editor-ai-request", handler);
    return () => window.removeEventListener("editor-ai-request", handler);
  }, []);

  useEffect(() => {
    if (open) requestAnimationFrame(() => textareaRef.current?.focus());
  }, [open]);

  const action = AI_ACTIONS.find((a) => a.id === detail?.action);
  const changed = value.trim() !== "" && value !== original;

  const apply = () => {
    if (!detail || !changed) return;
    setOpen(false);
    // Wait for the dialog to release focus before writing back into the editor.
    requestAnimationFrame(() =>
      onSubmit({ action: detail.action, text: value, blockId: detail.blockId, range: detail.range })
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[560px] rounded-xl border border-gray-200 bg-white p-0 shadow-2xl">
        <DialogHeader className="border-b border-gray-100 px-6 py-4">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold text-gray-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white">
              <Sparkles size={15} />
            </span>
            {action?.title ?? "AI Assistant"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 px-6 py-5">
          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Selected text</p>
            <blockquote className="max-h-28 overflow-y-auto rounded-lg border-l-4 border-gray-200 bg-gray-50 px-3 py-2 font-serif text-sm leading-relaxed text-gray-600">
              {original}
            </blockquote>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Replace with</p>
            <Textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) apply();
              }}
              className="min-h-[130px] rounded-lg border-gray-200 font-serif text-[15px] leading-relaxed focus-visible:ring-violet-300"
              placeholder="Rewrite the selection…"
            />
          </div>
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
            Static preview: AI suggestions need the backend. Edit the text above and apply it to your selection.
          </p>
        </div>

        <DialogFooter className="flex items-center justify-between border-t border-gray-100 px-6 py-3">
          <span className="text-xs text-gray-400">⌘/Ctrl + Enter to apply</span>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!changed}
              onClick={apply}
              className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:opacity-90"
            >
              Replace selection
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

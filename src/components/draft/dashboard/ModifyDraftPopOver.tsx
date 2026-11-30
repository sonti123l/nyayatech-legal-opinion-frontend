import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";

export default function ModifyDraftPopOver({
  isGenerating,
  handleConfirm,
}: {
  isGenerating: boolean;
  handleConfirm: () => void;
}) {
  const [textareaContent, setTextAreaContent] = useState("");
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40">
      <div className="bg-white w-[500px] max-w-full p-6 rounded-lg shadow-lg relative">
        <button className="absolute top-3 right-3 text-gray-400 hover:text-gray-600">
          ✕
        </button>
        <h2 className="text-lg font-semibold mb-2">Modify Draft</h2>
        <p className="text-sm text-gray-600 mb-4">
          How do you want the draft to be modified?
        </p>
        <Textarea
          className="w-full h-28 p-2 border border-gray-300 rounded-md mb-4 resize-none focus:outline-none focus:ring-2 focus:ring-black"
          value={textareaContent}
          onChange={(e) => setTextAreaContent(e.target.value)}
          placeholder="Enter your instructions..."
        />
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="outline" disabled={isGenerating}>
            Cancel
          </Button>
          <Button
            size="sm"
            className="bg-black hover:bg-gray-800 text-white"
            onClick={handleConfirm}
            disabled={isGenerating}
          >
            {isGenerating ? "Generating..." : "Submit"}
          </Button>
        </div>
      </div>
    </div>
  );
}

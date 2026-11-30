import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { useDraft } from "~/hooks/use-draft";
import { getFieldGroups } from "~/lib/helpers/keyFieldsHelper";

import CustomAlignmentTune from "../EditorJsTools/customAlignmentTool";
import { CustomHeaderTool } from "../EditorJsTools/customHeaderTool";
import CustomIndentTune from "../EditorJsTools/customIndentTune";
import { TextColorTool } from "../EditorJsTools/customTextTool";
import { CustomVariableTune } from "../EditorJsTools/customVariableTune";
import { AiAssistantTool, type AiRequestDetail } from "../EditorJsTools/AiAssistantTool";
import { CustomTableTool } from "../EditorJsTools/customTableTool";
import { CustomPageBreakTool } from "../EditorJsTools/customPageBreakTool";
import { StrikethroughTool, UnderlineTool } from "../EditorJsTools/inlineTools";
import AiPromptDialog from "./AiAssistantDialog";
import EditorSkeleton from "./EmptyEditorSkeleton";
import EditorToolbar from "./EditorToolbar";
import { PAGE, PAGE_STRIDE, paginate } from "../EditorJsTools/pagination";
import "@fontsource-variable/source-serif-4";
import "./editor.css";

const HOLDER_ID = "editorjs";
const BLOCK_TUNES = ["customAlignmentTune", "customIndentTune"];

const countWords = (el: HTMLElement | null) =>
  (el?.innerText.trim().match(/\S+/g) ?? []).length;

export default function EditorJsComponent({
  blocks,
  updateEditorJs,
  editorRef,
  setBlocks,
  deleteFields,
  acceptVariableTune,
  loading,
  whereToDeleteSpans,
}: {
  blocks: any;
  updateEditorJs: Boolean;
  editorRef: any;
  setBlocks: any;
  deleteFields?: (blocks: any) => any;
  acceptVariableTune?: boolean;
  loading?: boolean;
  whereToDeleteSpans?: string;
}) {
  const undoRef = useRef<any>(null);
  const [newDataForFields, setNewDataForFields] = useState<any>([]);
  const [words, setWords] = useState(0);
  const [lastEdited, setLastEdited] = useState<Date | null>(null);
  const [ready, setReady] = useState(false);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const flowRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const layoutQueued = useRef(false);

  /** Re-run the page layout on the next frame (coalesces bursts of changes). */
  const scheduleLayout = () => {
    if (layoutQueued.current) return;
    layoutQueued.current = true;
    requestAnimationFrame(() => {
      layoutQueued.current = false;
      if (flowRef.current) setPages(paginate(flowRef.current));
    });
  };

  // Re-paginate whenever the document's rendered size changes (typing, fonts, images...).
  useEffect(() => {
    const flow = flowRef.current;
    if (!flow || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => scheduleLayout());
    ro.observe(flow);
    document.fonts?.ready.then(scheduleLayout);
    return () => ro.disconnect();
  }, [loading]);

  const onCanvasScroll = () => {
    const canvas = canvasRef.current;
    const flow = flowRef.current;
    if (!canvas || !flow) return;
    const offset = flow.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
    const y = canvas.clientHeight / 3 - offset;
    setCurrentPage(Math.min(pages, Math.max(1, Math.floor(y / PAGE_STRIDE) + 1)));
  };

  const {
    setEditorBlocks,
    setKeyWordsExtracted,
    fieldsDataForEditor,
    fieldsDataForTemplate,
    setMissingFieldsNeedToFill,
    setFieldsThatGotFilled,
  } = useDraft();

  // Keep the latest field data available to the (long-lived) onChange handler.
  const fieldsRef = useRef(fieldsDataForEditor);
  fieldsRef.current = fieldsDataForEditor;

  useEffect(() => {
    if (loading || typeof window === "undefined") return;
    let cancelled = false;

    const initEditor = async () => {
      const [{ default: EditorJS }, { default: Paragraph }, { default: List }, { default: Delimiter }, { default: Undo }] =
        await Promise.all([
          import("@editorjs/editorjs"),
          import("@editorjs/paragraph"),
          import("@editorjs/list"),
          import("@editorjs/delimiter"),
          import("editorjs-undo"),
        ]);
      if (cancelled) return;

      if (editorRef.current) {
        await editorRef.current.isReady;
        await editorRef.current.render(blocks);
        return;
      }

      const tools: Record<string, any> = {
        paragraph: {
          class: Paragraph,
          inlineToolbar: true,
          tunes: BLOCK_TUNES,
          config: { preserveBlank: true },
        },
        header: {
          class: CustomHeaderTool,
          inlineToolbar: true,
          tunes: BLOCK_TUNES,
          shortcut: "CMD+SHIFT+H",
          config: { levels: [1, 2, 3], defaultLevel: 2, placeholder: "Heading" },
        },
        list: {
          class: List,
          inlineToolbar: true,
          tunes: BLOCK_TUNES,
          shortcut: "CMD+SHIFT+L",
          config: { defaultStyle: "unordered" },
        },
        table: {
          class: CustomTableTool,
          inlineToolbar: true,
          tunes: ["customIndentTune"],
          config: { rows: 2, cols: 3, withHeadings: true },
        },
        delimiter: { class: Delimiter },
        pageBreak: { class: CustomPageBreakTool },

        underline: UnderlineTool,
        strikethrough: StrikethroughTool,
        textColor: TextColorTool,
        aiAssistant: AiAssistantTool,

        customAlignmentTune: { class: CustomAlignmentTune, config: { default: "left" } },
        customIndentTune: { class: CustomIndentTune, config: { max: 8, step: 32 } },
      };

      if (acceptVariableTune) {
        tools.variable = { class: CustomVariableTune, config: { keywords: fieldsDataForTemplate } };
      }

      const editor = new EditorJS({
        holder: HOLDER_ID,
        data: blocks,
        tools,
        inlineToolbar: [
          "aiAssistant",
          "bold",
          "italic",
          "underline",
          "strikethrough",
          "link",
          "textColor",
          ...(acceptVariableTune ? ["variable"] : []),
        ],
        placeholder: "Start drafting, or press “/” for blocks",
        minHeight: 40,
        onReady: () => {
          if (cancelled) return;
          undoRef.current = new Undo({ editor, config: { shortcuts: { undo: "CMD+Z", redo: "CMD+SHIFT+Z" } } });
          undoRef.current.initialize(blocks);
          setReady(true);
          // Some blocks (tables) finish rendering after onReady.
          setTimeout(() => {
            setWords(countWords(document.getElementById(HOLDER_ID)));
            scheduleLayout();
          }, 150);
        },
        async onChange() {
          const output = await editor.save();
          setWords(countWords(document.getElementById(HOLDER_ID)));
          setLastEdited(new Date());
          window.dispatchEvent(new Event("editor-changed"));
          scheduleLayout();

          if (deleteFields && whereToDeleteSpans === "templates") {
            const updatedFields = deleteFields(output);
            setKeyWordsExtracted(
              updatedFields.map((eachField: string) => ({
                field_key: eachField,
                field_type: "text",
                is_required: true,
              }))
            );
          } else if (deleteFields && whereToDeleteSpans === "drafts") {
            const updatedFields: string[] = deleteFields(output) ?? [];
            const byKey = new Map(fieldsRef.current.map((item: any) => [item.field_key, item]));
            setNewDataForFields(
              updatedFields.map((k) => byKey.get(k.trim())).filter(Boolean)
            );
          }

          setBlocks(output);
          setEditorBlocks(output);
        },
      });

      editorRef.current = editor;
    };

    initEditor();

    return () => {
      cancelled = true;
      if (editorRef.current?.destroy) {
        editorRef.current.destroy();
        editorRef.current = null;
      }
      undoRef.current = null;
      setReady(false);
    };
  }, [updateEditorJs, loading]);

  /** Replace the text the user selected (not the whole block) with the dialog result. */
  const handleSubmit = ({ text, range }: { text: string; range: Range | null; blockId: string; action: string | null }) => {
    if (!range) return toast.error("The selection was lost — select the text again.");
    const node = range.startContainer;
    const editable = (node.nodeType === 1 ? (node as Element) : node.parentElement)?.closest<HTMLElement>(
      "[contenteditable='true']"
    );
    if (!editable) return toast.error("Unable to find the selected text.");

    editable.focus({ preventScroll: true });
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    document.execCommand("insertText", false, text);
    toast.success("Selection updated");
  };

  useEffect(() => {
    if (!newDataForFields) return;
    const { filled, missing } = getFieldGroups({ data: { fields_data: newDataForFields } });
    setMissingFieldsNeedToFill(missing);
    setFieldsThatGotFilled(filled);
  }, [newDataForFields]);

  if (loading) return <EditorSkeleton />;

  return (
    <div className="nt-editor-shell">
      <EditorToolbar editorRef={editorRef} undoRef={undoRef} holderId={HOLDER_ID} />

      <div className="nt-canvas" ref={canvasRef} onScroll={onCanvasScroll}>
        <div
          className="nt-pages"
          data-ready={ready || undefined}
          style={{
            width: PAGE.width,
            height: pages * PAGE_STRIDE - PAGE.gap,
          }}
        >
          {Array.from({ length: pages }, (_, i) => (
            <div
              key={i}
              className="nt-sheet"
              style={{ top: i * PAGE_STRIDE, height: PAGE.height }}
              aria-hidden
            >
              <span className="nt-sheet__number">
                Page {i + 1} of {pages}
              </span>
            </div>
          ))}
          <div ref={flowRef} className="nt-flow" style={{ paddingLeft: PAGE.padX, paddingRight: PAGE.padX }}>
            <div id={HOLDER_ID} className="nt-editor" />
          </div>
        </div>
      </div>

      <footer className="nt-statusbar">
        <span>
          Page {Math.min(currentPage, pages)} of {pages}
        </span>
        <span className="nt-statusbar__dot" />
        <span>{words.toLocaleString()} {words === 1 ? "word" : "words"}</span>
        <span className="nt-statusbar__dot" />
        <span>{lastEdited ? `Edited ${lastEdited.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : "No changes yet"}</span>
        <span className="ml-auto hidden lg:inline">
          Type <kbd>/</kbd> for blocks · select text to format or <span className="text-violet-600 font-medium">Ask AI</span>
        </span>
      </footer>

      <AiPromptDialog onSubmit={handleSubmit} />
    </div>
  );
}

export type { AiRequestDetail };

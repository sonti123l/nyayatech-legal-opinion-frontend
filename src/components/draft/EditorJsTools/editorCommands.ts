import type EditorJS from "@editorjs/editorjs";
import CustomAlignmentTune, { type Alignment } from "./customAlignmentTool";
import CustomIndentTune from "./customIndentTune";

export type BlockKind =
  | "paragraph"
  | "h1"
  | "h2"
  | "h3"
  | "unordered"
  | "ordered"
  | "checklist"
  | "table"
  | "other";

export type ToolbarState = {
  blockId: string | null;
  kind: BlockKind;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  align: Alignment;
  indent: number;
};

export const EMPTY_STATE: ToolbarState = {
  blockId: null,
  kind: "paragraph",
  bold: false,
  italic: false,
  underline: false,
  strike: false,
  align: "left",
  indent: 0,
};

/* ---------- selection helpers (toolbar clicks must not lose the caret) ---------- */

let savedRange: Range | null = null;

export function saveSelection(holder: HTMLElement | null) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !holder) return;
  const range = sel.getRangeAt(0);
  if (holder.contains(range.commonAncestorContainer)) savedRange = range.cloneRange();
}

export function restoreSelection() {
  if (!savedRange) return;
  const node = savedRange.startContainer;
  const editable = (node.nodeType === 1 ? (node as Element) : node.parentElement)?.closest<HTMLElement>(
    "[contenteditable='true']"
  );
  editable?.focus({ preventScroll: true });
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(savedRange);
}

/* ---------- reading state ---------- */

function activeBlockElement(holder: HTMLElement | null): HTMLElement | null {
  const sel = window.getSelection();
  const node = sel?.anchorNode;
  if (!node || !holder?.contains(node)) return null;
  const el = node.nodeType === 1 ? (node as Element) : node.parentElement;
  return el?.closest<HTMLElement>(".ce-block") ?? null;
}

function kindOf(blockEl: HTMLElement): BlockKind {
  const heading = blockEl.querySelector("h1, h2, h3, h4, h5, h6");
  if (heading) return (["h1", "h2", "h3"].includes(heading.tagName.toLowerCase())
    ? heading.tagName.toLowerCase()
    : "h3") as BlockKind;
  if (blockEl.querySelector(".cdx-list-ordered")) return "ordered";
  if (blockEl.querySelector(".cdx-list-checklist")) return "checklist";
  if (blockEl.querySelector(".cdx-list-unordered, .cdx-list")) return "unordered";
  if (blockEl.querySelector(".tc-table, .tc-wrap")) return "table";
  if (blockEl.querySelector(".ce-paragraph")) return "paragraph";
  return "other";
}

export function readToolbarState(holder: HTMLElement | null): ToolbarState {
  const blockEl = activeBlockElement(holder);
  if (!blockEl) return EMPTY_STATE;
  const blockId = blockEl.dataset.id ?? null;
  const q = (cmd: string) => {
    try {
      return document.queryCommandState(cmd);
    } catch {
      return false;
    }
  };
  return {
    blockId,
    kind: kindOf(blockEl),
    bold: q("bold"),
    italic: q("italic"),
    underline: q("underline"),
    strike: q("strikeThrough"),
    align: (blockId && CustomAlignmentTune.forBlock(blockId)?.alignment) || "left",
    indent: (blockId && CustomIndentTune.forBlock(blockId)?.level) || 0,
  };
}

/* ---------- commands ---------- */

export function runInline(cmd: "bold" | "italic" | "underline" | "strikeThrough" | "removeFormat") {
  restoreSelection();
  document.execCommand(cmd);
}

export async function setBlockKind(editor: EditorJS, blockId: string, target: BlockKind) {
  const block = editor.blocks.getById(blockId);
  if (!block) return;
  const current = block.name;
  const index = editor.blocks.getBlockIndex(blockId);

  const level = target === "h1" ? 1 : target === "h2" ? 2 : target === "h3" ? 3 : null;

  if (level && current === "header") {
    await editor.blocks.update(blockId, { level });
  } else if (level) {
    await editor.blocks.convert(blockId, "header", { level });
  } else if (target === "paragraph" && current !== "paragraph") {
    await editor.blocks.convert(blockId, "paragraph");
  } else if (["unordered", "ordered", "checklist"].includes(target)) {
    if (current === "list") await editor.blocks.update(blockId, { style: target });
    else await editor.blocks.convert(blockId, "list", { style: target });
  } else {
    return;
  }

  // Put the caret back into the (possibly re-created) block.
  if (index >= 0) editor.caret.setToBlock(index, "end");
}

export function setAlignment(blockId: string | null, alignment: Alignment) {
  if (!blockId) return;
  CustomAlignmentTune.forBlock(blockId)?.setAlignment(alignment);
}

export function changeIndent(blockId: string | null, direction: 1 | -1) {
  if (!blockId) return;
  CustomIndentTune.forBlock(blockId)?.change(direction);
}

export function insertBlock(editor: EditorJS, type: string, blockId: string | null, data?: object) {
  const index = blockId ? editor.blocks.getBlockIndex(blockId) : editor.blocks.getBlocksCount() - 1;
  const at = (index ?? editor.blocks.getBlocksCount() - 1) + 1;
  editor.blocks.insert(type, data, undefined, at, true);
  editor.caret.setToBlock(at, "start");
}

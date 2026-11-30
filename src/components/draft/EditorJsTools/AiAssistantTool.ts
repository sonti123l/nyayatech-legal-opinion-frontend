import type { API } from "@editorjs/editorjs";
import { ICONS } from "./icons";

export type AiAction = "improve" | "formal" | "shorten" | "expand" | "reword";

export const AI_ACTIONS: { id: AiAction; title: string; icon: string }[] = [
  { id: "improve", title: "Improve writing", icon: ICONS.improve },
  { id: "formal", title: "Make more formal", icon: ICONS.formal },
  { id: "shorten", title: "Make shorter", icon: ICONS.shorten },
  { id: "expand", title: "Make longer", icon: ICONS.expand },
  { id: "reword", title: "Reword", icon: ICONS.reword },
];

export type AiRequestDetail = {
  action: AiAction;
  text: string;
  blockId: string;
  range: Range;
};

/**
 * Inline "Ask AI" tool. Opens a submenu of rewrite actions for the selected text
 * and fires an `editor-ai-request` window event that the AI dialog listens to.
 */
export class AiAssistantTool {
  private api: API;
  private range: Range | null = null;
  private text = "";
  private blockId = "";

  static get isInline() {
    return true;
  }

  static get title() {
    return "Ask AI";
  }

  constructor({ api }: { api: API }) {
    this.api = api;
  }

  private captureSelection() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    this.range = sel.getRangeAt(0).cloneRange();
    this.text = sel.toString().trim();
    const index = this.api.blocks.getCurrentBlockIndex();
    this.blockId = index >= 0 ? this.api.blocks.getBlockByIndex(index)?.id ?? "" : "";
  }

  render() {
    this.captureSelection();
    return {
      icon: ICONS.sparkles,
      title: "Ask AI",
      children: {
        items: AI_ACTIONS.map((a) => ({
          icon: a.icon,
          title: a.title,
          closeOnActivate: true,
          onActivate: () => {
            if (!this.range || !this.text) return;
            this.api.inlineToolbar.close();
            window.dispatchEvent(
              new CustomEvent<AiRequestDetail>("editor-ai-request", {
                detail: { action: a.id, text: this.text, blockId: this.blockId, range: this.range },
              })
            );
          },
        })),
      },
    } as any;
  }
}

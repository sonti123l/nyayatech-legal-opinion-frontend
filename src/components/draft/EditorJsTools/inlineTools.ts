import type { API, InlineTool } from "@editorjs/editorjs";
import { ICONS } from "./icons";

/**
 * Base class for inline tools that toggle a single wrapping tag (<u>, <s>, ...).
 * Uses EditorJS selection helpers so toggling on/off works on partial selections.
 */
abstract class WrapInlineTool implements InlineTool {
  protected api: API;
  protected button: HTMLButtonElement;
  protected abstract tag: string;
  protected abstract icon: string;

  static get isInline() {
    return true;
  }

  constructor({ api }: { api: API }) {
    this.api = api;
    this.button = document.createElement("button");
    this.button.type = "button";
    this.button.classList.add(this.api.styles.inlineToolButton);
  }

  render() {
    this.button.innerHTML = this.icon;
    return this.button;
  }

  surround(range: Range | null) {
    if (!range) return;
    const existing = this.api.selection.findParentTag(this.tag.toUpperCase());
    if (existing) this.unwrap(existing);
    else this.wrap(range);
  }

  private wrap(range: Range) {
    const el = document.createElement(this.tag);
    el.appendChild(range.extractContents());
    range.insertNode(el);
    this.api.selection.expandToTag(el);
  }

  private unwrap(el: HTMLElement) {
    this.api.selection.expandToTag(el);
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const contents = range.extractContents();
    el.parentNode?.removeChild(el);
    range.insertNode(contents);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  checkState() {
    const active = !!this.api.selection.findParentTag(this.tag.toUpperCase());
    this.button.classList.toggle(this.api.styles.inlineToolButtonActive, active);
    return active;
  }
}

export class UnderlineTool extends WrapInlineTool {
  protected tag = "u";
  protected icon = ICONS.underline;
  static get title() {
    return "Underline";
  }
  static get shortcut() {
    return "CMD+U";
  }
  static get sanitize() {
    return { u: {} };
  }
}

export class StrikethroughTool extends WrapInlineTool {
  protected tag = "s";
  protected icon = ICONS.strike;
  static get title() {
    return "Strikethrough";
  }
  static get shortcut() {
    return "CMD+SHIFT+X";
  }
  static get sanitize() {
    return { s: {} };
  }
}

export const TEXT_COLORS = [
  { name: "Default", value: "inherit" },
  { name: "Gray", value: "#6b7280" },
  { name: "Red", value: "#dc2626" },
  { name: "Orange", value: "#ea580c" },
  { name: "Green", value: "#16a34a" },
  { name: "Blue", value: "#2563eb" },
  { name: "Purple", value: "#7c3aed" },
];

export const HIGHLIGHT_COLORS = [
  { name: "No highlight", value: "transparent" },
  { name: "Yellow", value: "#fef08a" },
  { name: "Green", value: "#bbf7d0" },
  { name: "Blue", value: "#bfdbfe" },
  { name: "Pink", value: "#fbcfe8" },
  { name: "Gray", value: "#e5e7eb" },
];

/** Applies text / highlight colour to the current selection as inline CSS spans. */
export function applyColor(kind: "text" | "bg", value: string) {
  document.execCommand("styleWithCSS", false, "true");
  document.execCommand(kind === "text" ? "foreColor" : "hiliteColor", false, value);
}

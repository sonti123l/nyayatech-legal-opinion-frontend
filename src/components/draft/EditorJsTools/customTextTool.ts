import type { API } from "@editorjs/editorjs";
import { ICONS, swatch } from "./icons";
import { applyColor, HIGHLIGHT_COLORS, TEXT_COLORS } from "./inlineTools";

/**
 * Inline "Color" tool: a nested menu with text colours and highlight colours.
 *
 * It is also the single place that whitelists <span> attributes, which keeps the
 * draft field placeholders (<span data-field="..." class="...">) intact when
 * EditorJS sanitizes paragraphs, headings and tables.
 */
export class TextColorTool {
  private api: API;
  private range: Range | null = null;

  static get isInline() {
    return true;
  }

  static get title() {
    return "Color";
  }

  static get sanitize() {
    return {
      span: {
        style: true,
        class: true,
        "data-field": true,
        "missing-field": true,
        "field-type": true,
      },
    };
  }

  constructor({ api }: { api: API }) {
    this.api = api;
  }

  private remember() {
    const sel = window.getSelection();
    this.range = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
  }

  private restore() {
    if (!this.range) return;
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(this.range);
  }

  private item(kind: "text" | "bg", name: string, value: string) {
    return {
      icon: swatch(value, kind),
      title: name,
      name: `${kind}-${name}`,
      closeOnActivate: true,
      onActivate: () => {
        this.restore();
        applyColor(kind, value);
        this.api.inlineToolbar.close();
      },
    };
  }

  render() {
    this.remember();
    return {
      icon: ICONS.textColor,
      title: "Color",
      children: {
        items: [
          ...TEXT_COLORS.map((c) => this.item("text", c.name, c.value)),
          { type: "separator" },
          ...HIGHLIGHT_COLORS.map((c) => this.item("bg", c.name, c.value)),
        ],
      },
    } as any;
  }
}

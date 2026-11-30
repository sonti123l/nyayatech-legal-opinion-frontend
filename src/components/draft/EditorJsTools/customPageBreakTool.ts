import { ICONS } from "./icons";

/** Page break block: renders a labelled dashed rule and forces a new page when printed. */
export class CustomPageBreakTool {
  static get toolbox() {
    return { title: "Page break", icon: ICONS.pageBreak };
  }

  static get isReadOnlySupported() {
    return true;
  }

  render() {
    const el = document.createElement("div");
    el.className = "nt-page-break";
    el.contentEditable = "false";
    el.innerHTML = `<span class="nt-page-break__label">Page break</span>`;
    return el;
  }

  save() {
    return {};
  }
}

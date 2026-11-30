import type { API, BlockAPI, BlockTune } from "@editorjs/editorjs";
import { ICONS } from "./icons";

export type Alignment = "left" | "center" | "right" | "justify";

interface AlignmentTuneData {
  alignment: Alignment;
}

const OPTIONS: { name: Alignment; title: string; icon: string }[] = [
  { name: "left", title: "Align left", icon: ICONS.alignLeft },
  { name: "center", title: "Align center", icon: ICONS.alignCenter },
  { name: "right", title: "Align right", icon: ICONS.alignRight },
  { name: "justify", title: "Justify", icon: ICONS.alignJustify },
];

/**
 * Block tune: text alignment. Shows in the block "⋮⋮" menu and can also be driven
 * from the top toolbar via `CustomAlignmentTune.forBlock(id)`.
 */
export default class CustomAlignmentTune implements BlockTune {
  private static registry = new Map<string, CustomAlignmentTune>();

  static get isTune() {
    return true;
  }

  static forBlock(blockId: string) {
    return CustomAlignmentTune.registry.get(blockId);
  }

  private block: BlockAPI;
  private data: AlignmentTuneData;
  private wrapper: HTMLElement | null = null;

  constructor({ data, block, config }: { api: API; data?: AlignmentTuneData; block: BlockAPI; config?: { default?: Alignment } }) {
    this.block = block;
    this.data = { alignment: data?.alignment ?? config?.default ?? "left" };
    CustomAlignmentTune.registry.set(block.id, this);
  }

  get alignment() {
    return this.data.alignment;
  }

  render() {
    return OPTIONS.map((opt) => ({
      icon: opt.icon,
      title: opt.title,
      toggle: "alignment",
      isActive: () => this.data.alignment === opt.name,
      closeOnActivate: true,
      onActivate: () => this.setAlignment(opt.name),
    }));
  }

  wrap(content: HTMLElement) {
    const wrapper = document.createElement("div");
    wrapper.classList.add("nt-align");
    wrapper.appendChild(content);
    this.wrapper = wrapper;
    this.apply();
    return wrapper;
  }

  setAlignment(alignment: Alignment) {
    this.data.alignment = alignment;
    this.apply();
    this.block.dispatchChange();
  }

  private apply() {
    if (!this.wrapper) return;
    this.wrapper.style.textAlign = this.data.alignment;
    this.wrapper.dataset.align = this.data.alignment;
  }

  save(): AlignmentTuneData {
    return { alignment: this.data.alignment };
  }

  destroy() {
    if (CustomAlignmentTune.registry.get(this.block.id) === this) {
      CustomAlignmentTune.registry.delete(this.block.id);
    }
  }
}

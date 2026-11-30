import type { API, BlockAPI, BlockTune } from "@editorjs/editorjs";
import { ICONS } from "./icons";

interface IndentTuneData {
  indentLevel: number;
}

interface IndentConfig {
  max?: number;
  step?: number;
}

/**
 * Block tune: left indentation in fixed steps. Available from the block menu
 * and the top toolbar via `CustomIndentTune.forBlock(id)`.
 */
export default class CustomIndentTune implements BlockTune {
  private static registry = new Map<string, CustomIndentTune>();

  static get isTune() {
    return true;
  }

  static forBlock(blockId: string) {
    return CustomIndentTune.registry.get(blockId);
  }

  private block: BlockAPI;
  private data: IndentTuneData;
  private max: number;
  private step: number;
  private wrapper: HTMLElement | null = null;

  constructor({ data, block, config }: { api: API; data?: IndentTuneData; block: BlockAPI; config?: IndentConfig }) {
    this.block = block;
    this.max = config?.max ?? 8;
    this.step = config?.step ?? 32;
    this.data = { indentLevel: Math.min(Math.max(Number(data?.indentLevel) || 0, 0), this.max) };
    CustomIndentTune.registry.set(block.id, this);
  }

  get level() {
    return this.data.indentLevel;
  }

  render() {
    return [
      {
        icon: ICONS.indent,
        title: "Increase indent",
        isDisabled: this.data.indentLevel >= this.max,
        closeOnActivate: true,
        onActivate: () => this.change(1),
      },
      {
        icon: ICONS.outdent,
        title: "Decrease indent",
        isDisabled: this.data.indentLevel <= 0,
        closeOnActivate: true,
        onActivate: () => this.change(-1),
      },
    ];
  }

  wrap(content: HTMLElement) {
    const wrapper = document.createElement("div");
    wrapper.classList.add("nt-indent");
    wrapper.appendChild(content);
    this.wrapper = wrapper;
    this.apply();
    return wrapper;
  }

  change(direction: 1 | -1) {
    const next = Math.min(Math.max(this.data.indentLevel + direction, 0), this.max);
    if (next === this.data.indentLevel) return;
    this.data.indentLevel = next;
    this.apply();
    this.block.dispatchChange();
  }

  private apply() {
    if (!this.wrapper) return;
    this.wrapper.style.paddingLeft = `${this.data.indentLevel * this.step}px`;
  }

  save(): IndentTuneData {
    return { indentLevel: this.data.indentLevel };
  }

  destroy() {
    if (CustomIndentTune.registry.get(this.block.id) === this) {
      CustomIndentTune.registry.delete(this.block.id);
    }
  }
}

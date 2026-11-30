import type {
  API,
  BlockTool,
  BlockToolConstructorOptions,
  PasteEvent,
} from "@editorjs/editorjs";
import { ICONS } from "./icons";

type Level = 1 | 2 | 3 | 4 | 5 | 6;

interface HeaderData {
  text: string;
  level: Level;
}

interface HeaderConfig {
  levels?: number[];
  defaultLevel?: number;
  placeholder?: string;
}

const LEVEL_ICONS: Record<number, string> = {
  1: ICONS.heading1,
  2: ICONS.heading2,
  3: ICONS.heading3,
};

/**
 * Heading block (H1–H6). Alignment and indentation are handled by block tunes,
 * so this tool only owns the text and the level.
 */
export class CustomHeaderTool implements BlockTool {
  private api: API;
  private readOnly: boolean;
  private levels: Level[];
  private defaultLevel: Level;
  private placeholder: string;
  private data: HeaderData;
  private element: HTMLHeadingElement;

  static get isReadOnlySupported() {
    return true;
  }

  static get toolbox() {
    return [1, 2, 3].map((level) => ({
      icon: LEVEL_ICONS[level],
      title: `Heading ${level}`,
      data: { level },
    }));
  }

  static get sanitize() {
    // Object rule => EditorJS merges in inline-tool rules (spans, marks, links...).
    return { text: { br: true }, level: false };
  }

  static get conversionConfig() {
    return { export: "text", import: "text" };
  }

  static get pasteConfig() {
    return { tags: ["H1", "H2", "H3", "H4", "H5", "H6"] };
  }

  constructor({ data, config, api, readOnly }: BlockToolConstructorOptions<HeaderData, HeaderConfig>) {
    this.api = api;
    this.readOnly = readOnly;
    this.levels = ((config?.levels as Level[]) ?? [1, 2, 3]).filter((l) => l >= 1 && l <= 6);
    this.defaultLevel = (config?.defaultLevel as Level) ?? 2;
    this.placeholder = config?.placeholder ?? "Heading";
    this.data = {
      text: data?.text ?? "",
      level: this.normalizeLevel(data?.level),
    };
    this.element = this.createElement();
  }

  private normalizeLevel(level?: number): Level {
    const l = Number(level) as Level;
    return this.levels.includes(l) ? l : this.defaultLevel;
  }

  private createElement(): HTMLHeadingElement {
    const el = document.createElement(`h${this.data.level}`) as HTMLHeadingElement;
    el.classList.add("nt-heading", `nt-heading--${this.data.level}`);
    el.innerHTML = this.data.text;
    el.dataset.placeholder = this.api.i18n.t(this.placeholder);
    el.contentEditable = this.readOnly ? "false" : "true";
    return el;
  }

  render() {
    return this.element;
  }

  renderSettings() {
    return this.levels.map((level) => ({
      icon: LEVEL_ICONS[level] ?? ICONS.heading3,
      title: `Heading ${level}`,
      isActive: this.data.level === level,
      closeOnActivate: true,
      toggle: "heading-level",
      onActivate: () => this.setLevel(level),
    }));
  }

  /** Change the heading level in place, keeping the current text. */
  setLevel(level: number) {
    this.data = { text: this.element.innerHTML, level: this.normalizeLevel(level) };
    const next = this.createElement();
    this.element.replaceWith(next);
    this.element = next;
  }

  get currentLevel() {
    return this.data.level;
  }

  merge(data: HeaderData) {
    this.element.insertAdjacentHTML("beforeend", data.text);
  }

  validate(data: HeaderData) {
    return data.text.trim() !== "";
  }

  save(): HeaderData {
    return { text: this.element.innerHTML, level: this.data.level };
  }

  onPaste(event: PasteEvent) {
    const content = event.detail as { data: HTMLElement };
    const tag = content.data.tagName;
    this.data = { text: content.data.innerHTML, level: this.normalizeLevel(Number(tag.charAt(1))) };
    const next = this.createElement();
    this.element.replaceWith(next);
    this.element = next;
  }
}

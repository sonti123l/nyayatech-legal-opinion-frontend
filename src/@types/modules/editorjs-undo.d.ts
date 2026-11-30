declare module "editorjs-undo" {
  import type EditorJS from "@editorjs/editorjs";
  export default class Undo {
    constructor(options: { editor: EditorJS; config?: Record<string, unknown>; maxLength?: number });
    initialize(data: unknown): void;
    undo(): void;
    redo(): void;
    clear(): void;
  }
}

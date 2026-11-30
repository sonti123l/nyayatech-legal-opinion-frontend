import Table from "@editorjs/table";

/**
 * Table block. Uses the official @editorjs/table UI (row/column menus, headings toggle).
 * No own sanitize rule, so EditorJS applies the inline-tool rules to every cell,
 * which keeps field spans, colours and links inside cells.
 */
export class CustomTableTool extends (Table as any) {
  static get toolbox() {
    return {
      title: "Table",
      icon: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M12 3v18"/></svg>',
    };
  }
}

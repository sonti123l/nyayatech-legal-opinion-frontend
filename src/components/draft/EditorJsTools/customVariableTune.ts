export class CustomVariableTune {
  static get isInline() {
    return true;
  }

  private button: HTMLButtonElement;
  private api: any;
  private config: any;
  private currentRange: Range | null = null;
  private selectedText: string = "";
  private selectionListener: any;

  constructor({ api, config }: { api: any; config: any }) {
    this.api = api;
    this.config = config;
    this.button = document.createElement("button");
    this.button.type = "button";
    this.button.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M7 4H4v16h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M17 4h3v16h-3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
    this.button.classList.add("ce-inline-tool");
    this.button.title = "Convert to variable";

    this.button.addEventListener("click", (e) => {
      e.preventDefault();
      this.handleClick();
    });

    this.selectionListener = () => this.updateButtonState();
    document.addEventListener("selectionchange", this.selectionListener);

    this.updateButtonState();
  }

  private updateButtonState() {
    const sel = window.getSelection();
    const hasSelection = sel && !sel.isCollapsed && sel.toString().trim();
    this.button.style.opacity = hasSelection ? "1" : "0.4";
    this.button.style.pointerEvents = hasSelection ? "auto" : "none";
  }

  handleClick() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;

    this.selectedText = selection.toString().trim();
    if (!this.selectedText) return;

    this.currentRange = selection.getRangeAt(0);
    this.showModal();
  }

  private normalizeKey(text: string) {
    return text
      .trim()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/\|/g, " or ")
      .replace(/[^a-z0-9_\s]/g, "")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");
  }

  private showModal() {
    document.getElementById("variable-tune-modal")?.remove();

    const modal = document.createElement("div");
    modal.id = "variable-tune-modal";
    modal.style.cssText = `
      position: fixed; inset: 0;
      display:flex; justify-content:center; align-items:center;
      background: rgba(0,0,0,0.25); z-index:10000;
    `;

    const keyBase = this.normalizeKey(this.selectedText);
    const exists = this.config.keywords.some(
      (f: any) => f.field_key === keyBase
    );

    modal.innerHTML = `
      <div style="background:white; padding:24px; min-width:380px; border-radius:4px; box-shadow:0 10px 40px rgba(0,0,0,0.25); font-family:system-ui;">
        
        <h3 style="margin:0 0 16px;">Create Variable Field</h3>

        <label style="font-size:13px; color:#555;">Original Text</label>
        <input type="text" value="${this.escapeHtml(this.selectedText)}" disabled style="width:100%; padding:10px; margin:6px 0 16px; background:#f4f4f4; border:1px solid #ccc;"/>

        <label style="font-size:13px; color:#555;">Variable Name</label>
        <input id="variable-input" type="text" value="${keyBase.replace(/_/g, " ")}" style="width:100%; padding:10px; border:1px solid black; margin-top:6px;"/>

        <div style="margin-top:10px; font-size:14px;">
          Preview: <strong id="preview" style="font-family:monospace; background:#f0fff0; padding:3px 6px; border-radius:4px;">[${keyBase}]</strong>
          <p id="error-message" style="color:red; margin-top:6px; height:16px;"></p>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:20px;">
          <button id="cancel-btn" style="padding:6px 10px;">Cancel</button>
          <button id="insert-btn" style="padding:6px 10px; background:black; color:white;">
            Insert
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const input = modal.querySelector("#variable-input") as HTMLInputElement;
    const insertBtn = modal.querySelector("#insert-btn") as HTMLButtonElement;
    const preview = modal.querySelector("#preview")!;
    const errorBox = modal.querySelector("#error-message")!;

    input.addEventListener("beforeinput", (e: any) => {
      const allowed = /^[a-zA-Z0-9 _&|]$/;
      if (e.data && !allowed.test(e.data)) e.preventDefault();
    });

    const updateValidation = () => {
      const cleanKey = this.normalizeKey(input.value);
      preview.textContent = cleanKey ? `[${cleanKey}]` : "[variable]";

      const duplicate = this.config.keywords.some(
        (f: any) => f.field_key.trim() === cleanKey.trim()
      );

      errorBox.textContent = duplicate
        ? `⚠️ Field "${cleanKey}" already exists.`
        : "";
    };

    input.addEventListener("input", updateValidation);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !insertBtn.disabled) insertBtn.click();
      if (e.key === "Escape") modal.remove();
    });

    modal.querySelector("#cancel-btn")?.addEventListener("click", () => {
      modal.remove();
      this.restoreSelection();
    });

    insertBtn.addEventListener("click", () => {
      const finalKey = this.normalizeKey(input.value);
      if (!finalKey) return;
      this.notifyVariableCreated(finalKey, this.selectedText);
      this.insertVariableSpan(finalKey);
      modal.remove();
    });

    setTimeout(() => input.focus(), 50);
  }

  private notifyVariableCreated(key: string, originalText: string) {
    window.dispatchEvent(
      new CustomEvent("variable:created", {
        detail: { key, originalText, timestamp: Date.now() },
      })
    );
  }

  private insertVariableSpan(key: string) {
    if (!this.currentRange) return;

    const span = document.createElement("span");
    span.setAttribute("data-field", key);
    span.setAttribute("missing-field", "true");
    span.setAttribute("field-type", "text");
    span.classList.add("variable-field");
    span.contentEditable = "false";
    span.style.cssText = `
      background:#fff3cd;
      padding:2px 6px;
      border:1px solid #ffeaa7;
      font-family:monospace;
      border-radius:4px;
      user-select:none;
    `;
    span.textContent = `[${key}]`;

    this.currentRange.deleteContents();
    this.currentRange.insertNode(span);

    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      const newRange = document.createRange();
      newRange.setStartAfter(span);
      sel.addRange(newRange);
    }

    this.api.inlineToolbar.close();
  }

  private restoreSelection() {
    if (!this.currentRange) return;
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(this.currentRange);
  }

  private escapeHtml(text: string): string {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  destroy() {
    document.removeEventListener("selectionchange", this.selectionListener);
  }

  render() {
    return this.button;
  }

  surround() {}
  checkState() {}
  clear() {}
}

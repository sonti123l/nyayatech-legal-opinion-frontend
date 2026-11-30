import { Menu } from "@base-ui/react/menu";
import { Popover } from "@base-ui/react/popover";
import type EditorJS from "@editorjs/editorjs";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  ChevronDown,
  Heading1,
  Heading2,
  Heading3,
  IndentDecrease,
  IndentIncrease,
  Italic,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Plus,
  Redo2,
  RemoveFormatting,
  Scissors,
  Strikethrough,
  Table2,
  Type,
  Underline,
  Undo2,
  Baseline,
} from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  changeIndent,
  EMPTY_STATE,
  insertBlock,
  readToolbarState,
  restoreSelection,
  runInline,
  saveSelection,
  setAlignment,
  setBlockKind,
  type BlockKind,
  type ToolbarState,
} from "../EditorJsTools/editorCommands";
import { applyColor, HIGHLIGHT_COLORS, TEXT_COLORS } from "../EditorJsTools/inlineTools";

type Props = {
  editorRef: React.MutableRefObject<EditorJS | null>;
  undoRef: React.MutableRefObject<{ undo: () => void; redo: () => void } | null>;
  holderId: string;
};

const BLOCK_KINDS: { kind: BlockKind; label: string; icon: ReactNode; hint?: string }[] = [
  { kind: "paragraph", label: "Normal text", icon: <Type size={16} /> },
  { kind: "h1", label: "Heading 1", icon: <Heading1 size={16} /> },
  { kind: "h2", label: "Heading 2", icon: <Heading2 size={16} /> },
  { kind: "h3", label: "Heading 3", icon: <Heading3 size={16} /> },
  { kind: "unordered", label: "Bulleted list", icon: <List size={16} /> },
  { kind: "ordered", label: "Numbered list", icon: <ListOrdered size={16} /> },
  { kind: "checklist", label: "Checklist", icon: <ListChecks size={16} /> },
];

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const mod = isMac ? "⌘" : "Ctrl+";

export default function EditorToolbar({ editorRef, undoRef, holderId }: Props) {
  const [state, setState] = useState<ToolbarState>(EMPTY_STATE);
  const holder = () => document.getElementById(holderId);

  const refresh = useCallback(() => {
    const h = document.getElementById(holderId);
    const sel = window.getSelection();
    // Keep the last known state while focus is inside the toolbar / its popups.
    if (!sel?.anchorNode || !h?.contains(sel.anchorNode)) return;
    setState(readToolbarState(h));
  }, [holderId]);

  useEffect(() => {
    document.addEventListener("selectionchange", refresh);
    window.addEventListener("editor-changed", refresh);
    return () => {
      document.removeEventListener("selectionchange", refresh);
      window.removeEventListener("editor-changed", refresh);
    };
  }, [refresh]);

  /** Prevents toolbar clicks from stealing the editor caret. */
  const keepCaret = (e: React.MouseEvent | React.PointerEvent) => {
    saveSelection(holder());
    e.preventDefault();
  };

  const after = () => requestAnimationFrame(refresh);

  /** editorjs-undo can throw when its history no longer matches the blocks; never crash the page. */
  const history = (dir: "undo" | "redo") => {
    try {
      Promise.resolve(undoRef.current?.[dir]()).catch(() => {});
    } catch {
      /* ignore */
    }
    after();
  };

  const inline = (cmd: Parameters<typeof runInline>[0]) => {
    runInline(cmd);
    after();
  };

  const toBlock = async (kind: BlockKind) => {
    const editor = editorRef.current;
    if (!editor || !state.blockId) return;
    await setBlockKind(editor, state.blockId, kind);
    after();
  };

  const insert = (type: string, data?: object) => {
    const editor = editorRef.current;
    if (!editor) return;
    insertBlock(editor, type, state.blockId, data);
    after();
  };

  const current = BLOCK_KINDS.find((b) => b.kind === state.kind);
  const hasBlock = !!state.blockId;
  const textBlock = ["paragraph", "h1", "h2", "h3"].includes(state.kind);

  return (
    <div className="nt-toolbar" role="toolbar" aria-label="Formatting">
      <Group>
        <ToolButton tip={`Undo (${mod}Z)`} onMouseDown={keepCaret} onClick={() => history("undo")}>
          <Undo2 size={16} />
        </ToolButton>
        <ToolButton tip={`Redo (${mod}Shift+Z)`} onMouseDown={keepCaret} onClick={() => history("redo")}>
          <Redo2 size={16} />
        </ToolButton>
      </Group>

      <Divider />

      <Menu.Root>
        <Menu.Trigger
          className="nt-tb-select"
          disabled={!hasBlock}
          onPointerDown={() => saveSelection(holder())}
          data-tip="Text style"
        >
          <span className="nt-tb-select__icon">{current?.icon ?? <Type size={16} />}</span>
          <span className="nt-tb-select__label">{current?.label ?? (state.kind === "table" ? "Table" : "Normal text")}</span>
          <ChevronDown size={14} className="opacity-60" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner sideOffset={6} align="start" className="z-50">
            <Menu.Popup className="nt-menu">
              {BLOCK_KINDS.map((b) => (
                <Menu.Item key={b.kind} className="nt-menu__item" onClick={() => toBlock(b.kind)}>
                  <span className="nt-menu__icon">{b.icon}</span>
                  <span className={`flex-1 nt-menu__label--${b.kind}`}>{b.label}</span>
                  {state.kind === b.kind && <Check size={14} className="text-indigo-600" />}
                </Menu.Item>
              ))}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>

      <Divider />

      <Group>
        <ToolButton tip={`Bold (${mod}B)`} active={state.bold} onMouseDown={keepCaret} onClick={() => inline("bold")}>
          <Bold size={16} />
        </ToolButton>
        <ToolButton tip={`Italic (${mod}I)`} active={state.italic} onMouseDown={keepCaret} onClick={() => inline("italic")}>
          <Italic size={16} />
        </ToolButton>
        <ToolButton tip={`Underline (${mod}U)`} active={state.underline} onMouseDown={keepCaret} onClick={() => inline("underline")}>
          <Underline size={16} />
        </ToolButton>
        <ToolButton tip="Strikethrough" active={state.strike} onMouseDown={keepCaret} onClick={() => inline("strikeThrough")}>
          <Strikethrough size={16} />
        </ToolButton>

        <Popover.Root>
          <Popover.Trigger
            className="nt-tb-btn"
            data-tip="Text color & highlight"
            onPointerDown={() => saveSelection(holder())}
          >
            <Baseline size={16} />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner sideOffset={6} className="z-50">
              <Popover.Popup className="nt-menu nt-colors">
                <p className="nt-colors__title">Text color</p>
                <div className="nt-colors__grid">
                  {TEXT_COLORS.map((c) => (
                    <Popover.Close
                      key={c.name}
                      className="nt-colors__chip"
                      title={c.name}
                      onClick={() => {
                        restoreSelection();
                        applyColor("text", c.value);
                      }}
                    >
                      <span style={{ color: c.value === "inherit" ? "#111827" : c.value }}>A</span>
                    </Popover.Close>
                  ))}
                </div>
                <p className="nt-colors__title">Highlight</p>
                <div className="nt-colors__grid">
                  {HIGHLIGHT_COLORS.map((c) => (
                    <Popover.Close
                      key={c.name}
                      className="nt-colors__chip"
                      title={c.name}
                      onClick={() => {
                        restoreSelection();
                        applyColor("bg", c.value);
                      }}
                    >
                      <span
                        className={c.value === "transparent" ? "nt-colors__none" : "nt-colors__fill"}
                        style={{ background: c.value }}
                      />
                    </Popover.Close>
                  ))}
                </div>
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      </Group>

      <Divider />

      <Group>
        {(
          [
            ["left", <AlignLeft size={16} />, "Align left"],
            ["center", <AlignCenter size={16} />, "Align center"],
            ["right", <AlignRight size={16} />, "Align right"],
            ["justify", <AlignJustify size={16} />, "Justify"],
          ] as const
        ).map(([value, icon, tip]) => (
          <ToolButton
            key={value}
            tip={tip}
            disabled={!hasBlock}
            active={hasBlock && state.align === value}
            onMouseDown={keepCaret}
            onClick={() => {
              setAlignment(state.blockId, value);
              after();
            }}
          >
            {icon}
          </ToolButton>
        ))}
      </Group>

      <Divider />

      <Group>
        <ToolButton tip="Bulleted list" active={state.kind === "unordered"} disabled={!hasBlock} onMouseDown={keepCaret}
          onClick={() => toBlock(state.kind === "unordered" ? "paragraph" : "unordered")}>
          <List size={16} />
        </ToolButton>
        <ToolButton tip="Numbered list" active={state.kind === "ordered"} disabled={!hasBlock} onMouseDown={keepCaret}
          onClick={() => toBlock(state.kind === "ordered" ? "paragraph" : "ordered")}>
          <ListOrdered size={16} />
        </ToolButton>
        <ToolButton tip="Decrease indent" disabled={!hasBlock || state.indent === 0} onMouseDown={keepCaret}
          onClick={() => { changeIndent(state.blockId, -1); after(); }}>
          <IndentDecrease size={16} />
        </ToolButton>
        <ToolButton tip="Increase indent" disabled={!hasBlock} onMouseDown={keepCaret}
          onClick={() => { changeIndent(state.blockId, 1); after(); }}>
          <IndentIncrease size={16} />
        </ToolButton>
      </Group>

      <Divider />

      <Menu.Root>
        <Menu.Trigger className="nt-tb-select nt-tb-select--compact" onPointerDown={() => saveSelection(holder())} data-tip="Insert">
          <Plus size={16} />
          <span className="nt-tb-select__label">Insert</span>
          <ChevronDown size={14} className="opacity-60" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner sideOffset={6} align="start" className="z-50">
            <Menu.Popup className="nt-menu">
              <Menu.Item className="nt-menu__item" onClick={() => insert("table", { withHeadings: true, content: [["", "", ""], ["", "", ""]] })}>
                <span className="nt-menu__icon"><Table2 size={16} /></span>
                <span className="flex-1">Table</span>
              </Menu.Item>
              <Menu.Item className="nt-menu__item" onClick={() => insert("delimiter")}>
                <span className="nt-menu__icon"><Minus size={16} /></span>
                <span className="flex-1">Section divider</span>
              </Menu.Item>
              <Menu.Item className="nt-menu__item" onClick={() => insert("pageBreak")}>
                <span className="nt-menu__icon"><Scissors size={16} /></span>
                <span className="flex-1">Page break</span>
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>

      <div className="ml-auto flex items-center">
        <ToolButton tip="Clear formatting" disabled={!textBlock} onMouseDown={keepCaret} onClick={() => inline("removeFormat")}>
          <RemoveFormatting size={16} />
        </ToolButton>
      </div>
    </div>
  );
}

function Group({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-0.5">{children}</div>;
}

function Divider() {
  return <span className="nt-tb-divider" aria-hidden />;
}

function ToolButton({
  children,
  tip,
  active,
  disabled,
  onClick,
  onMouseDown,
}: {
  children: ReactNode;
  tip: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  onMouseDown?: (e: React.MouseEvent) => void;
}) {
  return (
    <button
      type="button"
      className="nt-tb-btn"
      data-active={active || undefined}
      data-tip={tip}
      aria-label={tip}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={onMouseDown}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

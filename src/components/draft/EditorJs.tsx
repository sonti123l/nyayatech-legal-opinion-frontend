import { useCallback, useEffect, useState } from "react";
import { useDraft } from "~/hooks/use-draft";
import { escapeRegExp } from "~/lib/constants/draftConstants";
import { STATIC_DRAFT_META, STATIC_EDITOR_DATA } from "~/data/staticDraft";
import EditorJsComponent from "./dashboard/EditorJsComponent";
import { deleteFieldsFromFieldsAndEditor } from "./convertorTools/deleteFields";

const HtmlViewerEditor = ({
  focusedField,
  editorRef,
}: {
  focusedField: string | null;
  editorRef: any;
}) => {
  const [updateEditorJs] = useState<Boolean>(false);

  const [initialBlocks, setInitialBlocks] = useState<any>(STATIC_EDITOR_DATA);
  const [currentFocusedField, setCurrentFocusedField] = useState<string | null>(
    null
  );

  const { setEditorBlocks, setDraftGeneratedDate, setLoader } = useDraft();

  useEffect(() => {
    setCurrentFocusedField(focusedField);
  }, [focusedField]);

  // Load the static draft content once (replaces the removed document API).
  useEffect(() => {
    setLoader(false);
    setInitialBlocks(STATIC_EDITOR_DATA);
    setEditorBlocks(STATIC_EDITOR_DATA);
    setDraftGeneratedDate(STATIC_DRAFT_META.created_at);
  }, []);

  const removeCurrentHighlight = useCallback(() => {
    const mentionElements = document.querySelectorAll("[data-field]");
    mentionElements.forEach((el) => el.classList.remove("mention-highlight"));
  }, []);

  const scrollToMention = useCallback(
    (mentionId: string) => {
      try {
        removeCurrentHighlight();

        const mentionElements = document.querySelectorAll(
          `[data-field="${mentionId.trim()}"]`
        );

        if (mentionElements.length === 0) {
          return false;
        }

        mentionElements.forEach((el) => {
          el.classList.add("mention-highlight");
        });

        mentionElements[0].scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        return true;
      } catch (error) {
        return false;
      }
    },
    [removeCurrentHighlight]
  );

  useEffect(() => {
    if (!currentFocusedField || !editorRef.current) return;

    scrollToMention(currentFocusedField);
  }, [currentFocusedField]);

  useEffect(() => {
    const handler = async (event: Event) => {
      const editor = editorRef.current;
      if (!editor) return;

      const editorEl = document.getElementById("editorjs");
      if (!editorEl) return;

      const { detail: fieldValues } = event as CustomEvent<
        Record<string, string>
      >;

      for (const [key, value] of Object.entries(fieldValues)) {
        const spans = editorEl.querySelectorAll(
          `span[data-field="${key.trim()}"]`
        );
        spans.forEach((span) => {
          const filled = !!value.trim();
          span.textContent = value.trim() || `[${key}]`;
          span.classList.toggle("field-type", filled);
          span.classList.toggle("missing-field", !filled);
        });

        const regex = new RegExp(`\\[\\s*${escapeRegExp(key)}\\s*\\]`, "g");

        editorEl.querySelectorAll("*").forEach((node) => {
          if (node.childNodes?.length) {
            node.childNodes.forEach((child) => {
              if (
                child.nodeType === Node.TEXT_NODE &&
                regex.test(child.textContent || "")
              ) {
                child.textContent = (child.textContent || "").replace(
                  regex,
                  value.trim() || `[${key}]`
                );
              }
            });
          }
        });
      }

      const output = await editor.save();
      setInitialBlocks(output);
      setEditorBlocks(output.blocks);
    };

    window.addEventListener("applyFields", handler);
    return () => window.removeEventListener("applyFields", handler);
  }, []);

  return (
    <EditorJsComponent
      blocks={initialBlocks}
      updateEditorJs={updateEditorJs}
      editorRef={editorRef}
      setBlocks={setInitialBlocks}
      loading={false}
      deleteFields={deleteFieldsFromFieldsAndEditor}
      whereToDeleteSpans="drafts"
    />
  );
};

export default HtmlViewerEditor;

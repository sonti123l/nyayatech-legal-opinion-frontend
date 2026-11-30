import { useParams } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import EditorJS from "@editorjs/editorjs";
import { convertHtmlToEditorJs } from "../../convertorTools/convertHtmlToEditorJs";
import { useDraft } from "~/hooks/use-draft";
import { checkSpans } from "../editorToHtml/createSpans";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getTemplatePreview, saveTemplate } from "~/http/services/template";
import { toast } from "sonner";
import EditorJsComponent from "../../dashboard/EditorJsComponent";
import { deleteFieldsFromFieldsAndEditor } from "../../convertorTools/deleteFields";

const TemplateHtmlViewerEditor = ({
  focusedField,
}: {
  focusedField: string | null;
}) => {
  const editorRef = useRef<EditorJS | null>(null);
  const queryClient = useQueryClient();
  const { tempId } = useParams({ strict: false });
  const {
    setKeyWordsExtracted,
    setTemplateTitle,
    setEditorBlocks,
    setLoader,
    setFieldsDataForTemplate,
    setNewFieldCreatedHighlighting,
  } = useDraft();

  const [updateEditorJs, setUpdateEditorJs] = useState<Boolean>(false);
  const [outputData, setOutputData] = useState<any>({});
  const [currentFocusedField, setCurrentFocusedField] = useState<string | null>(
    null
  );

  const { data, isLoading, isSuccess, isError, error } = useQuery({
    queryKey: ["template-preview", tempId],
    queryFn: async () => {
      const response = await getTemplatePreview(String(tempId));
      return response?.data;
    },
    enabled: !!tempId,
    refetchOnWindowFocus: false,
  });

  if (isError) {
    toast.error(error?.message);
  }

  if (isLoading) {
    setLoader(true);
  }

  const { mutateAsync: saveTemplateMutation } = useMutation({
    mutationKey: ["save-template"],
    mutationFn: async (payload: any) => {
      const response = await saveTemplate(String(tempId), payload);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["template-preview"] });
    },
    onError(error) {
      toast.error(error?.message);
    },
  });

  useEffect(() => {
    setCurrentFocusedField(focusedField);
  }, [focusedField]);

  useEffect(() => {
    if (!isSuccess || !data?.data) return;

    setLoader(false);
    const { editor_blocks, html_content, fields, title } = data?.data;
    setFieldsDataForTemplate(fields);

    if (!editor_blocks) {
      const convertedData = convertHtmlToEditorJs(html_content);
      setOutputData(convertedData);
      setEditorBlocks(convertedData);
      const payload = {
        fields: fields,
        editor_blocks: convertedData,
      };

      toast.promise(saveTemplateMutation(payload), {
        loading: "Saving template and fields…",
        success: "Template and fields saved successfully.",
        error: "Unable to save template and fields.",
      });
    } else if (html_content) {
      setOutputData(editor_blocks);
      setEditorBlocks(editor_blocks);
    }
    setTemplateTitle(title);
    setUpdateEditorJs(!updateEditorJs);
    setKeyWordsExtracted(fields);
  }, [isSuccess, data]);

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
    if (!focusedField) {
      const handleVariableCreated = async (e: Event) => {
        const event = e as CustomEvent<{ key: string; originalText: string }>;
        const { key, originalText: rawOriginal } = event.detail;

        const editor = editorRef.current;
        if (!editor) return;

        await editor.isReady;

        const normalize = (text: string) =>
          text
            .replace(/[\[\]\{\}]/g, "")
            .trim()
            .toLowerCase();

        const normalizedOriginal = normalize(rawOriginal);

        const originalFieldWithoutBrackets = rawOriginal
          .replace(/^[\[\{]+|[\]\}]+$/g, "")
          .trim();

        setKeyWordsExtracted((prev: any[]) => {
          const index = prev.findIndex(
            (item) => item.field_key.trim().toLowerCase() === normalizedOriginal
          );

          if (index !== -1) {
            const updated = [...prev];
            updated[index] = {
              ...updated[index],
              field_key: key.trim(),
            };

            return [
              ...new Map(updated.map((f) => [f?.field_key.trim(), f])).values(),
            ];
          }

          const temp = [
            {
              field_key: key.trim(),
              field_type: "text",
              is_required: true,
            },
            ...prev,
          ];

          const uniqueFields = [
            ...new Map(temp.map((f) => [f?.field_key.trim(), f])).values(),
          ];

          return uniqueFields;
        });

        const updatedBlocksData = checkSpans(
          originalFieldWithoutBrackets,
          key,
          outputData,
          rawOriginal
        );

        setNewFieldCreatedHighlighting(originalFieldWithoutBrackets);
        setOutputData(updatedBlocksData);
        setEditorBlocks(updatedBlocksData);

        await editor.render(updatedBlocksData);
      };

      window.addEventListener("variable:created", handleVariableCreated);
      return () =>
        window.removeEventListener("variable:created", handleVariableCreated);
    }
  }, [setKeyWordsExtracted, outputData, checkSpans, currentFocusedField]);

  return (
    <EditorJsComponent
      blocks={outputData}
      updateEditorJs={updateEditorJs}
      editorRef={editorRef}
      setBlocks={setOutputData}
      deleteFields={deleteFieldsFromFieldsAndEditor}
      acceptVariableTune={true}
      loading={isLoading}
      whereToDeleteSpans="templates"
    />
  );
};

export default TemplateHtmlViewerEditor;

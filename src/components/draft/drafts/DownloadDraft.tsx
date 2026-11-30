import { chatsListApi } from "~/http/services/draft-generation";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import EditorJsComponent from "../dashboard/EditorJsComponent";

export default function DownloadDraft() {
  const { id } = useParams({ strict: false });
  const editorRef = useRef<any>(null);
  const [outputData, setOutputData] = useState<any>(null);
  const [updateEditorJs, setUpdateEditorJs] = useState<Boolean>(false);

  const { data, isSuccess, isError, error } = useQuery({
    queryKey: ["draftHistory", id],
    queryFn: async () => {
      const response = await chatsListApi(id || "");
      return response.data;
    },
    enabled: !!id,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (isError) toast.error(error.message);
  }, [isError]);

  useEffect(() => {
    if (isSuccess && data?.data) {
      setOutputData(data.data.editor_blocks);
      setUpdateEditorJs(true);
    }
  }, [isSuccess, data]);

  return (
    <EditorJsComponent
      blocks={outputData}
      updateEditorJs={updateEditorJs}
      editorRef={editorRef}
      setBlocks={setOutputData}
    />
  );
}

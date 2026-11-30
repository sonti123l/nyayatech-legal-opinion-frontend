import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { FileText, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import * as pdfjsLib from "pdfjs-dist";
import {
  AddTemplateAPI,
  categoriesDropDown,
  getTemplateTags,
  TemplateUploadAPI,
} from "~/http/services/template";
import { File as FileIcon } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Errors,
  FileProgress,
} from "~/lib/interfaces/draft/keywordsExtraction";
import { FileUploadDialog } from "~/components/case/view/FileUploadDialog";
import { sliceFilename } from "~/lib/helpers/sliceFilename";
import { CircleProgress } from "~/components/icons/draft-icons/circular-progress.animation";
import CategoryComboBox from "../dashboard/CategoryComboBox";
import { TagsSelect } from "../dashboard/TagsList";
import React from "react";

export default function UploadNewDraftTemplate() {
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState<number[]>([]);
  const [progressList, setProgressList] = useState<FileProgress[]>([]);
  const [key, setKey] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("");
  const [openPreviewDialog, setOpenPreviewDialog] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewThumbnail, setPreviewThumbnail] = useState<null | string>(null);
  const [thumbnailFileForUpload, setThumbNailFileForUpload] = useState<File[]>(
    []
  );
  const [fileSizeError, setFileSizeError] = useState("");
  const mainFileInputRef = useRef<HTMLInputElement | null>(null);
  const fileSize = 20 * 1024 * 1024;
  useEffect(() => {
    if (typeof window !== "undefined") {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
    }
  }, []);

  const {
    data: dropDownListCategoriesData,
    isLoading: categoriesDataloading,
    isError: categoriesFetchingError,
    error: categoriesDataError,
  } = useQuery({
    queryKey: ["categories-drop-down"],
    queryFn: async () => {
      const response = await categoriesDropDown();
      return response?.data?.data;
    },
  });

  const {
    data: tagsListData,
    isLoading: tagsListDataLoading,
    isError: tagsDataFetchingError,
    error: tagsDataError,
  } = useQuery({
    queryKey: ["tags"],
    queryFn: async () => {
      const res = await getTemplateTags();
      return res?.data?.data;
    },
  });

  const addTemplateMutation = useMutation({
    mutationFn: async (payload: {
      title: string;
      category_id: number | null;
      description?: string;
      template_object_key: string;

      tags: number[];
    }) => {
      const response = await AddTemplateAPI(payload);
      return response?.data;
    },
    onSuccess: (data) => {
      toast.success(data.message);
      setFiles([]);
      setTitle("");
      setTags([]);
      setPreviewUrl(null);
      setKey([]);
      setErrors({});
      navigate({ to: `/templates/preview/${data?.data?.id}` });
    },
    onError: (error: any) => {
      if (error.status === 422) {
        setErrors(error.data.err_data);
      } else {
        toast.error(error?.message);
      }
    },
    onMutate: () => {
      setErrors({});
    },
  });

  const isSubmitting = addTemplateMutation.isPending;

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && validateFileType(droppedFile)) {
      setFiles([droppedFile]);
      handleFileUploadLogic(droppedFile);
    }
  };

  const handleFileUploadLogic = async (file: File) => {
    const payload = {
      file_type: file.name.split(".").pop(),
      file_size: file.size,
      file_name: file.name,
    };

    if (!file) return;

    try {
      updateProgress(file.name, 0, "uploading");

      const uploadData = await TemplateUploadAPI(payload);
      const uploadKey = uploadData.data.data.file_key;
      const targetUrl = uploadData.data.data.target_url;

      if (!uploadKey) {
        throw new Error("Failed to retrieve file key from upload.");
      }

      await uploadWithProgress(targetUrl, file, (p) =>
        updateProgress(file.name, p, "uploading")
      );

      updateProgress(file.name, 100, "uploaded");
      clearError("template_object_key");
      return uploadKey;
    } catch (err) {
      updateProgress(file.name, 0, "failed");

      throw err;
    }
  };

  const uploadWithProgress = (
    url: string,
    file: File,
    onProgress: (p: number) => void
  ) =>
    new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", url);
      xhr.setRequestHeader("Content-Type", file.type);

      xhr.upload.onprogress = (e) => {
        if (!e.lengthComputable) return;
        onProgress(Math.round((e.loaded / e.total) * 100));
      };

      xhr.onload = () =>
        xhr.status >= 200 && xhr.status < 300
          ? resolve()
          : reject(new Error(`Upload failed with status ${xhr.status}`));
      xhr.onerror = () => {
        reject(new Error("Network error during upload"));
        toast.error("Network error during upload");
      };
      xhr.send(file);
    });

  const updateProgress = (
    fileName: string,
    p: number,
    status?: FileProgress["status"]
  ) => {
    setProgressList((prev) =>
      prev
        .map((f) =>
          f.name === fileName
            ? { ...f, progress: p, status: status || f.status }
            : f
        )
        .concat(
          prev.some((f) => f.name === fileName)
            ? []
            : [{ name: fileName, progress: p, status: status || "pending" }]
        )
    );
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile?.size > fileSize) {
      setFileSizeError("File size exceed 20 MB");
      setFiles([]);
    } else if (selectedFile && validateFileType(selectedFile)) {
      setFileSizeError("");
      const url = URL.createObjectURL(selectedFile);
      setFiles([selectedFile]);
      setPreviewUrl(url);
      if (selectedFile?.type === "application/pdf") {
        const reader = new FileReader();
        reader.onload = () => {
          generateThumbnail(reader.result as string);
        };
        reader.readAsDataURL(selectedFile);
      } else {
        setPreviewThumbnail(url);
      }
      setOpenPreviewDialog(true);
    } else {
      setFiles([]);
      return;
    }
  };

  const handleConfirmUpload = async () => {
    if (!files[0]) return;

    try {
      setKey([]);

      const [mainKey, thumbKey] = await Promise.all([
        handleFileUploadLogic(files[0]),
        handleFileUploadLogic(thumbnailFileForUpload[0]),
      ]);

      setKey([mainKey, thumbKey]);
      setPreviewUrl(null);
      setOpenPreviewDialog(false);
    } catch (err) {
      toast.error("Upload cancelled due to an error.");

      setFiles([]);
      setProgressList([]);
      setKey([]);
      setThumbNailFileForUpload([]);
      setPreviewThumbnail(null);

      if (mainFileInputRef.current) {
        mainFileInputRef.current.value = "";
      }
    }
  };

  const handleCancelUpload = () => {
    setFiles([]);
    setProgressList([]);
    setKey([]);
    setThumbNailFileForUpload([]);
    setPreviewThumbnail(null);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    if (previewThumbnail) {
      URL.revokeObjectURL(previewThumbnail);
      setPreviewThumbnail(null);
    }

    setOpenPreviewDialog(false);

    if (mainFileInputRef.current) {
      mainFileInputRef.current.value = "";
    }
  };

  function dataURLtoFile(dataURL: string, filename: string) {
    const [header, base64] = dataURL.split(",");
    const mime = header.match(/:(.*?);/)![1];

    const binary = atob(base64);
    const len = binary.length;
    const u8arr = new Uint8Array(len);

    for (let i = 0; i < len; i++) {
      u8arr[i] = binary.charCodeAt(i);
    }

    return new File([u8arr], filename, { type: mime });
  }

  const generateThumbnail = async (base64String: string) => {
    const base64Data = base64String.split(",")[1] || base64String;
    const pdfBytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0));

    const loadingTask = pdfjsLib.getDocument({ data: pdfBytes });
    const pdf = await loadingTask.promise;

    const page = await pdf.getPage(1);

    const viewport = page.getViewport({ scale: 1 });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({ canvasContext: context!, viewport }).promise;

    setPreviewThumbnail(canvas.toDataURL("image/png"));

    const thumbnailFile = dataURLtoFile(
      canvas.toDataURL("image/png"),
      "thumbnail.png"
    );

    setThumbNailFileForUpload((prev) => [...prev, thumbnailFile]);
  };

  const validateFileType = (file: File) => {
    const allowed = ["application/pdf"];

    const isValid = allowed.includes(file.type);

    if (!isValid) {
      toast.error(
        `Unsupported file type! Only  .pdf files are allowed. You uploaded: ${file.type}`
      );
    }

    return isValid;
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleUpload = () => {
    const mappedCategory = selectedCategory ? selectedCategory : null;
    const addPayload = {
      title,
      category_id: mappedCategory ? Number(mappedCategory) : null,
      template_object_key: key[0],
      cover_page: key[1],
      tags,
    };

    addTemplateMutation.mutate(addPayload);
  };

  const clearError = (field: keyof Errors) => {
    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  if (categoriesFetchingError) {
    toast.error(categoriesDataError.message);
  } else if (tagsDataFetchingError) {
    toast.error(tagsDataError.message);
  }

  const getFilePreview = () => {
    if (!files[0] || !previewUrl) return null;

    const fileType = files[0].type;
    const fileName = files[0].name;

    if (fileType.startsWith("image/")) {
      return (
        <div className="flex flex-col items-center">
          <img
            src={previewUrl}
            alt="Preview"
            className="max-h-64 max-w-full object-contain"
          />
        </div>
      );
    }
    if (fileType === "application/pdf") {
      return (
        <div className="flex flex-col items-center">
          {previewThumbnail ? (
            <img
              src={previewThumbnail}
              alt="preview"
              className="w-[800px] max-h-[380px] object-contain"
            />
          ) : (
            <div className="bg-gray-100 p-6 mt-4">
              <div className="flex items-center justify-center">
                <FileIcon size={70} />
              </div>
              <p className="text-base mt-4">No Preview Available</p>
              <div className="text-sm text-gray-500 flex items-center justify-center">
                {files[0] && <p>{Math.round(files[0].size / 1024)} KB - PDF</p>}
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center">
        <div className="text-sm flex items-center justify-center">
          {sliceFilename(files[0]?.name, 25)}
        </div>
        <div className="bg-gray-100 p-6 mt-4">
          <div className="flex items-center justify-center">
            <FileIcon size={70} />
          </div>
          <p className="text-base mt-4">No Preview Available</p>
          <div className="text-sm text-gray-500 flex items-center justify-center">
            {files[0] && (
              <p>
                {Math.round(files[0].size / 1024)} KB -{" "}
                {files[0].type.split("/")[1]?.toUpperCase()}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  return addTemplateMutation.isPending ? (
    <div className="fixed inset-0 z-[9999] flex flex-col justify-center items-center bg-white/90 backdrop-blur-sm gap-3">
      <Loader2 className="animate-spin w-20 h-20 text-gray-700" />

      <div className="flex items-center gap-2">
        <p className="text-gray-700 text-sm md:text-base">
          Please wait while the fields are being extracted from your template
        </p>
        <span className="loading-dots-container">
          <span className="loading-dots"></span>
        </span>
      </div>
    </div>
  ) : (
    <Card className="h-[calc(100vh-59px)] w-full">
      <CardHeader>
        <Label className="text-lg text-gray-900">
          Upload New Draft Template
          <p className="text-xs 2xl:text-sm 3xl:!text-base text-gray-500 mt-2">
            Add new legal drafts or update existing templates for your library.
          </p>
        </Label>
      </CardHeader>
      <CardContent className="max-w-screen-xl mx-auto flex flex-col lg:flex-row gap-6">
        <div className="w-full flex flex-col items-center gap-3">
          <div className="w-full max-w-[800px]">
            <div className="border border-gray-300 rounded-none px-4.5 pb-4">
              <div
                className={`border-2 mt-3 border-dashed rounded-none p-3 text-center flex flex-col items-center justify-center gap-3 transition-colors ${
                  isDragging ? "border-black bg-gray-50" : "border-gray-300"
                }`}
                onDrop={handleFileDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                <div className="bg-gray-100 p-2 rounded-none flex items-center justify-center">
                  <FileText className="w-5 h-5 text-gray-700" />
                </div>

                <p className="text-[#121212]">Drag & drop your file here</p>

                <input
                  ref={mainFileInputRef}
                  disabled={isSubmitting}
                  id="file-input"
                  type="file"
                  className="hidden"
                  onChange={handleFileSelect}
                />

                <Button
                  className="px-6 border border-gray-200 hover:border-gray-500"
                  onClick={() => document.getElementById("file-input")?.click()}
                >
                  Browse Files
                </Button>

                <p className="text-xs text-gray-500 mt-1">Supported: .pdf</p>
              </div>
              {fileSizeError && <p className="text-red-500">{fileSizeError}</p>}
            </div>

            {errors.template_object_key?.[0] && (
              <p className="text-red-500 text-sm ml-1">
                {errors.template_object_key?.[0] ===
                `Invalid key: Expected "template_object_key" but received undefined`
                  ? "Upload a file"
                  : ""}
              </p>
            )}
          </div>

          {files.length > 0 && (
            <ul>
              {files.map((file) => {
                const progressItem = progressList.find(
                  (p) => p.name === file.name
                );

                return (
                  <li
                    key={file.name}
                    className="flex justify-between items-center rounded-none bg-white p-3 shadow-sm hover:bg-gray-50 w-[600px]"
                  >
                    <div className="flex gap-2">
                      <span className="text-xs text-gray-800">{file.name}</span>
                      <span className="text-xs text-gray-500">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </div>

                    {progressItem && (
                      <CircleProgress progress={progressItem.progress} />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className=" flex flex-col space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="title"
              className="text-sm font-medium text-gray-700"
            >
              Title
            </Label>

            <Input
              id="title"
              placeholder="Template Title"
              disabled={isSubmitting}
              value={title}
              onChange={(e) => {
                const v = e.target.value;
                setTitle(v.charAt(0).toUpperCase() + v.slice(1));
                clearError("title");
              }}
              className={`h-10 w-[600px] bg-blue-50 outline-none border-gray-300 border text-xs !text-sm ${
                errors.title?.[0] ? "border-red-500" : ""
              } rounded-none`}
            />

            {errors.title?.[0] && (
              <p className="text-red-500 text-sm">{errors.title?.[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="category"
              className="text-sm font-medium text-gray-700"
            >
              Template Category
            </Label>

            <CategoryComboBox
              categories={dropDownListCategoriesData?.categories}
              draftType={selectedCategory}
              classname={"h-12"}
              setDraftType={setSelectedCategory}
              categoryDisable={isSubmitting}
              clearError={clearError}
            />

            {errors.category_id?.[0] && (
              <p className="text-red-500 text-sm">{errors.category_id?.[0]}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Tags</Label>

            <TagsSelect
              tags={tags}
              setTags={setTags}
              tagsListData={tagsListData}
              tagsLoading={tagsListDataLoading}
              tagsDisable={isSubmitting}
            />
          </div>

          <div className="flex justify-end w-full">
            <div className="flex pb-5 space-x-3 pr-2">
              <Button onClick={() => navigate({ to: `/templates` })}>
                Cancel
              </Button>

              <Button
                onClick={handleUpload}
                disabled={addTemplateMutation.isPending}
                className="bg-black text-white rounded-none"
              >
                Add Template
              </Button>
            </div>
          </div>
        </div>
        <FileUploadDialog
          isOpen={openPreviewDialog}
          setIsOpen={setOpenPreviewDialog}
          getFilePreview={getFilePreview}
          handleCancelUpload={handleCancelUpload}
          handleConfirmUpload={handleConfirmUpload}
          isUploading={addTemplateMutation.isPending}
          progress={progressList[0]?.progress || 0}
          selectedFile={files[0]}
        />
      </CardContent>
    </Card>
  );
}

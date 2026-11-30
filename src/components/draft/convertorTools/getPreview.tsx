import FileIcon from "~/components/icons/file-icon";
import { sliceFilename } from "~/lib/helpers/sliceFilename";

export const getFilePreview = (
  files: any,
  previewUrl: string,
  previewThumbnail: any
) => {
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
              <FileIcon />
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
          <FileIcon />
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

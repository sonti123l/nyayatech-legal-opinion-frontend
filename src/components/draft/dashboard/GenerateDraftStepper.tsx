import DraftCaseIcon from "~/components/icons/draft-icons/draft-case-icon";
import DraftTemplateIcon from "~/components/icons/draft-icons/draft-template-icon";
import DraftTickIcon from "~/components/icons/draft-icons/draft-tick-icon";
import DraftTypeIcon from "~/components/icons/draft-icons/draft-type-icon";

export default function GenerateDraftStepper({
  step,
  id,
  isCompleted,
}: {
  step: string;
  id: string;
  isCompleted: (value: string) => boolean;
}) {
  return (
    <>
      <div className="ml-[200px] mt-1">
        <p className="text-2xl font-semibold text-gray-900">Create New Draft</p>
        <p className="text-sm text-gray-500 mt-1">
          Follow the steps to generate your legal draft
        </p>
      </div>

      <div className="flex justify-center items-center mt-12">
        <div className="flex items-center w-full max-w-md">
          {!id && (
            <>
              <div className="flex-1 flex flex-col items-center">
                {isCompleted("case") ? (
                  <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center">
                    <DraftTickIcon />
                  </div>
                ) : (
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                      step === "case"
                        ? "border-black"
                        : "border-gray-300 bg-white"
                    }`}
                  >
                    <DraftCaseIcon />
                  </div>
                )}
                <p
                  className={`mt-2 text-sm ${
                    step === "case" ? "text-black font-medium" : "text-gray-600"
                  }`}
                >
                  Case
                </p>
              </div>

              <div
                className={`flex-1 h-0.5 max-w-[120px] mx-auto -mt-5 ${
                  isCompleted("case") ? "bg-black" : "bg-gray-300"
                }`}
              />
            </>
          )}

          <div className="flex-1 flex flex-col items-center">
            {isCompleted("draftType") ? (
              <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center">
                <DraftTickIcon />
              </div>
            ) : (
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                  step === "draftType"
                    ? "border-black"
                    : "border-gray-300 bg-white"
                }`}
              >
                <DraftTypeIcon />
              </div>
            )}
            <p
              className={`mt-2 text-sm ${
                step === "draftType"
                  ? "text-black font-medium"
                  : "text-gray-600"
              }`}
            >
              Category
            </p>
          </div>

          <div
            className={`flex-1 h-0.5 max-w-[120px] mx-auto -mt-5 ${
              isCompleted("draftType") ? "bg-black" : "bg-gray-300"
            }`}
          />

          <div className="flex-1 flex flex-col items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                step === "templates"
                  ? "border-black"
                  : "border-gray-300 bg-white"
              }`}
            >
              <DraftTemplateIcon />
            </div>
            <p
              className={`mt-2 text-sm ${
                step === "templates"
                  ? "text-black font-medium"
                  : "text-gray-600"
              }`}
            >
              Templates
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

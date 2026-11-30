import { ChevronDown, Edit, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { OverflowContentTooltip } from "~/components/core/OverflowContentTooltip";

export default function DraftVersions({
  versions,
  isFetchingNextPage,
}: {
  versions: any;
  isFetchingNextPage: any;
}) {
  const [expandedVersion, setExpandedVersion] = useState("");

  const toggleVersion = (versionId: any) => {
    setExpandedVersion(expandedVersion === versionId ? null : versionId);
  };


  return (
    <div className="w-full">
      <div className="space-y-3">
        {versions.map((version: any) => (
          <div
            key={version.id}
            className="rounded-none overflow-hidden w-[380px]"
          >
            {/* Accordion Trigger */}
            <button
              onClick={() => toggleVersion(version.id)}
              className="w-full px-2 py-2 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <ChevronDown
                  className={`w-5 h-5 text-gray-600 transition-transform ${
                    expandedVersion === version.id ? "rotate-180" : ""
                  }`}
                />

                <div className="w-full flex flex-wrap justify-start flex-col items-center">
                  <OverflowContentTooltip text={version.title} />
                  <p className="text-xs text-gray-500">{version.created_at}</p>
                </div>
              </div>
            </button>

            {/* Accordion Content */}
            {expandedVersion === version.id && (
              <div className="p-4 bg-white space-y-4">
                {/* User Info */}
                {version.email && (
                  <div className="flex items-center gap-3 pb-3 border-b">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold">
                      {version.user
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")}
                    </div>

                    <div>
                      <p className="font-medium text-gray-900">
                        {version.user}
                      </p>
                      <p className="text-xs text-gray-500">{version.email}</p>
                    </div>
                  </div>
                )}

                {/* Changes Section */}
                {version.version_context.changes_made?.length > 0 && (
                  <div>
                    {version.version_context.changes_made.map(
                      (eachMap: any, idx: number) => (
                        <div key={idx}>
                          {/* Added */}
                          {eachMap.type === "added" ? (
                            <div className="border border-green-200 rounded-lg bg-green-50 overflow-hidden">
                              <div className="px-4 py-2 bg-green-100 border-b border-green-200">
                                <h4 className="font-semibold text-green-800 flex items-center gap-2">
                                  <Plus className="w-4 h-4" />
                                  Added
                                </h4>
                              </div>

                              <div className="bg-white border border-green-200 rounded p-3">
                                <p className="text-sm text-gray-700 flex items-start gap-2">
                                  <span className="text-green-600 font-bold">
                                    {eachMap.text}{" "}
                                  </span>
                                </p>
                              </div>
                            </div>
                          ) : null}

                          {/* Removed */}
                          {eachMap.type === "removed" ? (
                            <div className="border border-red-200 rounded-lg bg-red-50 overflow-hidden">
                              <div className="px-4 py-2 bg-red-100 border-b border-red-200">
                                <h4 className="font-semibold text-red-800 flex items-center gap-2">
                                  <Minus className="w-4 h-4" />
                                  Removed
                                </h4>
                              </div>
                              <div
                                key={idx}
                                className="bg-white border border-red-200 rounded p-3"
                              >
                                <p className="text-sm text-gray-700 flex items-start gap-2">
                                  <span className="text-red-600 font-bold">
                                    {" "}
                                    {eachMap.text}{" "}
                                  </span>
                                </p>
                              </div>
                            </div>
                          ) : null}

                          {/* Modified */}
                          {eachMap.type === "modified" ? (
                            <div className="border border-blue-200 rounded-lg bg-blue-50 overflow-hidden">
                              <div className="px-4 py-2 bg-blue-100 border-b border-blue-200">
                                <h4 className="font-semibold text-blue-800 flex items-center gap-2">
                                  <Edit className="w-4 h-4" />
                                  Modified
                                </h4>
                              </div>

                              <div
                                key={idx}
                                className="bg-white border border-blue-200 rounded p-3"
                              >
                                {" "}
                                <p className="text-sm text-gray-700 flex items-start gap-2">
                                  {" "}
                                  <span className="text-blue-600 font-bold">
                                    {" "}
                                    {eachMap.text}{" "}
                                  </span>
                                </p>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {isFetchingNextPage && (
        <div className="py-4 flex justify-center">
          <span>Loading more versions...</span>
        </div>
      )}
    </div>
  );
}

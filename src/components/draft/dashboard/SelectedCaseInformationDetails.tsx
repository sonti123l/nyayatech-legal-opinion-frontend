export default function SelectedCaseInformationDetails({
  id,
  singleCaseDetails,
  selectCase,
}: {
  id: string;
  singleCaseDetails: any;
  selectCase: string;
}) {
  return (
    <>
      {id ? (
        <div className="flex flex-col mt-2">
          <div className="w-full max-w-[1000px] mx-auto mt-2">
            <div className="flex items-center justify-between gap-[30px] rounded-none bg-slate-50 px-6 py-4 shadow-sm border border-slate-200 mb-3">
              <div className="flex flex-col">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                  Service
                </p>

                <p className="text-sm text-slate-800 font-semibold">
                  {singleCaseDetails?.data.case_issue.category || "—"}
                </p>
              </div>

              <div className="flex flex-col">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                  Case Type
                </p>

                <p className="text-sm text-slate-800 font-semibold">
                  {singleCaseDetails?.data.case_issue.case_type || "—"}
                </p>
              </div>

              <div className="flex flex-col">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                  Case Number
                </p>

                <p className="text-sm text-slate-800 font-semibold">
                  {singleCaseDetails?.data.temp_id || "—"}
                </p>
              </div>

              <div className="flex flex-col">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                  Issue
                </p>

                <p className="text-sm text-slate-800 font-semibold">
                  {singleCaseDetails?.data.case_issue.issue || "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : selectCase ? (
        <div className="flex flex-col mt-2">
          <div className="w-full max-w-[1000px] mx-auto mt-2">
            <div className="flex items-center justify-between gap-[30px] rounded-none bg-slate-50 px-6 py-4 shadow-sm border border-slate-200 mb-3">
              <div className="flex flex-col">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                  Service
                </p>

                <p className="text-sm text-slate-800 font-semibold">
                  {singleCaseDetails?.data.case_issue.category || "—"}
                </p>
              </div>

              <div className="flex flex-col">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                  Case Type
                </p>

                <p className="text-sm text-slate-800 font-semibold">
                  {singleCaseDetails?.data.case_issue.case_type || "—"}
                </p>
              </div>

              <div className="flex flex-col">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                  Case Number
                </p>

                <p className="text-sm text-slate-800 font-semibold">
                  {singleCaseDetails?.data.temp_id || "—"}
                </p>
              </div>

              <div className="flex flex-col">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                  Issue
                </p>

                <p className="text-sm text-slate-800 font-semibold">
                  {singleCaseDetails?.data.case_issue.issue || "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col mt-10" />
      )}
    </>
  );
}

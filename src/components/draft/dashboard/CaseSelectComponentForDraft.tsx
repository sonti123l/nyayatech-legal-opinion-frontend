import { SearchIcon } from "lucide-react";
import { useState } from "react";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";

export default function CaseSelectComponentForDraft({
  casesData,
  tempId,
  handleCaseId,
  loading,
  onSearchChange,
}: {
  casesData: any;
  tempId: string;
  handleCaseId: (value: string) => void;
  loading: boolean;
  onSearchChange: (value: string) => void;
}) {
  const [searchCase, setSearchCase] = useState("");

  const handleSearch = (value: string) => {
    setSearchCase(value);
    onSearchChange(value);
  };

  return (
    <Select value={tempId} onValueChange={handleCaseId}>
      <SelectTrigger
        className="
    w-[600px] h-12 
    bg-blue-50 border border-gray-200 text-black rounded-none
    flex items-center justify-between px-4
  "
      >
        {tempId ? (
          <span className="font-base">Case ID : {tempId.slice(0, 18)}...</span>
        ) : (
          <SelectValue placeholder="Select a case" />
        )}
      </SelectTrigger>

      <SelectContent className="bg-white shadow-lg border border-gray-200 rounded-none h-[250px]">
        <div className="fixed top-0 bg-white border-b border-gray-300 z-10 w-full px-2 py-2">
          <div className="relative">
            <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />

            <Input
              placeholder="Enter case details"
              value={searchCase}
              onChange={(e) => handleSearch(e.target.value)}
              className="
        h-5 text-sm
        pl-9  
        pr-3
        placeholder:text-gray-400
        rounded-none
        w-full
        outline-none
      "
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-32">
            <p className="text-sm text-gray-500 mt-[70px]">Loading...</p>
          </div>
        ) : (
          <div className="mt-8">
            {casesData?.length > 0 ? (
              casesData.map((eachCase: any) => (
                <div
                  key={eachCase.id}
                  className="flex flex-col justify-center items-center px-4 py-3 hover:bg-gray-50 cursor-pointer"
                >
                  <SelectItem
                    value={eachCase.temp_id}
                    className="text-sm font-semibold text-gray-900"
                  >
                    Case ID : {eachCase.temp_id}
                    <p className="text-sm text-gray-700">
                      {eachCase.user.first_name} {eachCase.user.last_name} vs{" "}
                      {eachCase.opp_first_name} {eachCase.opp_last_name}
                    </p>
                  </SelectItem>
                </div>
              ))
            ) : (
              <div className="flex justify-center items-center p-4 ">
                <p className="text-sm text-gray-500 mt-[70px]">
                  No cases available
                </p>
              </div>
            )}
          </div>
        )}
      </SelectContent>
    </Select>
  );
}

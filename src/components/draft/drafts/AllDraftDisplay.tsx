import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import Cookies from "js-cookie";
import { FileText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import SearchFilter from "~/components/case/list/SearchFilter";
import Pagination from "~/components/core/Pagination";
import { Button } from "~/components/ui/button";
import { SelectItem } from "~/components/ui/select";
import { getListDraftsAPI } from "~/http/services/draft-generation";
import EmptyCardSkeleton from "../EmptyCardSkeleton";
import { ClearableSelect } from "../dashboard/ClearableFilter";
import { mapUrlStatusToUI } from "~/lib/constants/draftConstants";
import DraftDisplayCard from "../dashboard/DraftDisplayCard";

export default function AllDraftDisplay() {
  const isFirstLoad = useRef(true);
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const userData = JSON.parse(Cookies.get("userData") || "{}");

  const [title, setTitle] = useState<string>(searchParams.get("title") || "");
  const [debouncedTitle, setDebouncedTitle] = useState("");
  const [debouncedSearchCaseId, setDebouncedSearchCaseId] = useState("");

  const [selectStatus, setSelectStatus] = useState<string>(
    mapUrlStatusToUI(searchParams.get("status"))
  );
  const [searchCaseTempId, setSearchCaseTempId] = useState<string>(
    searchParams.get("temp_id") || ""
  );

  const [pagination, setPagination] = useState({
    current_page: Number(searchParams.get("page")) || 1,
    page_size: Number(searchParams.get("page_size")) || 15,
  });

  const {
    isLoading,
    data: draftsData,
    isError,
    error,
  } = useQuery({
    queryKey: [
      "drafts",
      debouncedTitle,
      pagination,
      userData.id,
      selectStatus,
      debouncedSearchCaseId,
    ],
    queryFn: async () => {
      const queryParams = {
        page: pagination?.current_page,
        page_size: pagination?.page_size,
        ...(debouncedTitle && { title: debouncedTitle }),
        ...(debouncedSearchCaseId && { temp_id: debouncedSearchCaseId }),
        ...(selectStatus && {
          status: selectStatus,
        }),
        created_by: userData.id,
      };
      const response = await getListDraftsAPI(queryParams);
      return response?.data?.data;
    },
    enabled: !!pagination?.current_page,
    refetchOnWindowFocus: false,
  });

  const capturePageNum = (current_page: number) => {
    setPagination((prev) => ({ ...prev, current_page }));
    navigate({
      to: "/drafts",
      search: {
        ...Object.fromEntries(searchParams),
        page: current_page,
      },
    });
  };

  const captureRowPerItems = (pageSize: number) => {
    setPagination((prev) => ({
      ...prev,
      page_size: pageSize,
      current_page: 1,
    }));
    navigate({
      to: "/drafts",
      search: {
        ...Object.fromEntries(searchParams),
        page_size: pageSize,
        page: 1,
      },
    });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTitle(title);
      setDebouncedSearchCaseId(searchCaseTempId);
      if (!isFirstLoad.current) {
        setPagination((prev) => ({ ...prev, current_page: 1 }));
        navigate({
          to: "/drafts",
          search: {
            ...Object.fromEntries(searchParams),
            title: title,
            temp_id: searchCaseTempId,
            page: 1,
          },
        });
      } else {
        isFirstLoad.current = false;
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [title, searchCaseTempId]);

  useEffect(() => {
    const queryParams = {
      page: pagination?.current_page,
      page_size: pagination?.page_size,
      ...(debouncedTitle && { title: debouncedTitle }),
      ...(selectStatus && { status: selectStatus.toLocaleUpperCase() }),
    };

    navigate({
      to: "/drafts",
      search: queryParams,
    });
  }, [pagination, debouncedTitle, selectStatus]);

  if (isError) {
    toast.error(error?.message, {
      action: {
        label: "✕",
        onClick: () => {
          toast.dismiss();
        },
      },
    });
  }

  return (
    <div className="h-[calc(100vh-65px)] space-y-1 relative">
      <div className="flex justify-end items-center gap-4 mb-2">
        <SearchFilter
          searchString={title}
          setSearchString={setTitle}
          title="Search by Title"
        />
        <SearchFilter
          searchString={searchCaseTempId}
          setSearchString={setSearchCaseTempId}
          title="Search by case"
        />
        <ClearableSelect
          value={selectStatus}
          onValueChange={(value) => {
            const newVal = value === "All" ? "" : value;
            setSelectStatus(newVal);
            navigate({
              to: "/drafts",
              search: (prev) => ({
                ...prev,
                status: newVal || undefined,
                page: 1,
              }),
            });
          }}
          placeholder="Select Status"
          className="w-[200px] h-9 rounded-xs bg-white z-10 cursor-pointer"
        >
          <SelectItem value="IN_REVIEW">In Review</SelectItem>
          <SelectItem value="COMPLETED">Completed</SelectItem>
        </ClearableSelect>
        <Button
          onClick={() =>
            navigate({
              to: `/drafts/create-draft`,
            })
          }
          className="bg-black h-9 rounded-none hover:bg-gray-800 text-white"
        >
          + New Draft
        </Button>
      </div>

      {draftsData?.records?.length === 0 ? (
        <div className="flex justify-center items-center h-[calc(100vh-160px)] w-full px-4 mt-12 ">
          <div className="text-center space-y-4">
            <FileText className="w-12 h-12 text-gray-400 mx-auto" />
            {debouncedTitle.trim() ? (
              <p className="text-gray-500 text-lg">No results found</p>
            ) : selectStatus !== "All" ? (
              <p className="text-gray-500 text-base">No drafts found</p>
            ) : (
              <p className="text-gray-500 text-lg">No drafts available</p>
            )}
          </div>
        </div>
      ) : (
        <div className={`h-[calc(100vh-144px)] overflow-y-auto`}>
          {isLoading ? (
            <EmptyCardSkeleton count={12} />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 4xl:grid-cols-4 gap-x-3 gap-y-2 items-start pr-1">
                {draftsData?.records?.map((draft: any) => (
                  <DraftDisplayCard draft={draft} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {!isLoading && draftsData?.records?.length > 0 && (
        <div className="pagination cursor-pointer max-lg:hidden">
          <Pagination
            paginationDetails={draftsData?.pagination_info}
            capturePageNum={capturePageNum}
            captureRowPerItems={captureRowPerItems}
          />
        </div>
      )}
    </div>
  );
}

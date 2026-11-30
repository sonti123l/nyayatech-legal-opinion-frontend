import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import {
  categoriesDropDown,
  getListTemplateAPI,
} from "~/http/services/template";

import { useLocation, useNavigate } from "@tanstack/react-router";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import SearchFilter from "~/components/case/list/SearchFilter";
import PaginationComponent from "~/components/core/Pagination";
import { SelectItem } from "~/components/ui/select";
import { ClearableSelect } from "../dashboard/ClearableFilter";
import TemplatePreviewCard from "../dashboard/TemplatePreviewCard";
import { NoTemplatesIcon } from "~/components/icons/draft-icons/no-templates-icon";
import TemplateGallerySkeleton from "./templateFields/EmptyTemplateSkeleton";
import { OverflowContentTooltip } from "~/components/core/OverflowContentTooltip";

export default function LegalDraftTemplates() {
  const isFirstLoad = useRef(true);
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  const [selectCategory, setSelectCategory] = useState<string>(
    searchParams.get("category") || ""
  );

  const [title, setTitle] = useState<string>(searchParams.get("title") || "");
  const [debouncedTitle, setDebouncedTitle] = useState("");

  const [pagination, setPagination] = useState({
    current_page: Number(searchParams.get("page")) || 1,
    page_size: Number(searchParams.get("page_size")) || 15,
  });

  const {
    data: dropDownListCategoriesData,
    isLoading: categoriesDataLoading,
    isError: categoriesFetchingError,
    error: categoriesDataError,
  } = useQuery({
    queryKey: ["categories-drop-down"],
    queryFn: async () => {
      const response = await categoriesDropDown();
      return response?.data?.data;
    },
    refetchOnWindowFocus: false,
  });

  if (categoriesFetchingError) {
    toast.error(categoriesDataError?.message);
  }

  const {
    data: templatesData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["getTemplates", pagination, selectCategory, debouncedTitle],
    queryFn: async () => {
      const queryParams = {
        page: pagination?.current_page,
        page_size: pagination?.page_size,
        ...(debouncedTitle && { search_string: debouncedTitle }),
        ...(selectCategory && {
          category_id: selectCategory === "All" ? "" : selectCategory,
        }),
      };
      const response = await getListTemplateAPI(queryParams);
      return response?.data?.data;
    },
    refetchOnWindowFocus: false,
  });

  const capturePageNum = (current_page: number) => {
    setPagination((prev) => ({ ...prev, current_page }));
    navigate({
      to: "/templates",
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
      to: "/templates",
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
      if (!isFirstLoad.current) {
        setPagination((prev) => ({ ...prev, current_page: 1 }));
        navigate({
          to: "/templates",
          search: {
            ...Object.fromEntries(searchParams),
            search_string: title,
            page: 1,
          },
        });
      } else {
        isFirstLoad.current = false;
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [title]);

  useEffect(() => {
    const queryParams = {
      page: pagination?.current_page,
      page_size: pagination?.page_size,
      ...(debouncedTitle && { search_string: debouncedTitle }),
      ...(selectCategory &&
        selectCategory !== "All" && {
          category: selectCategory,
        }),
    };

    navigate({
      to: "/templates",
      search: queryParams,
    });
  }, [pagination, debouncedTitle, selectCategory]);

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
    <div className="h-full space-y-1 relative">
      <div className="flex justify-end items-center gap-4 mb-2">
        <SearchFilter
          searchString={title}
          setSearchString={setTitle}
          title="Search by Template"
        />
        <ClearableSelect
          value={selectCategory}
          onValueChange={(value) => {
            const newVal = value === "All" ? "" : value;
            setSelectCategory(newVal);
            navigate({
              to: "/templates",
              search: (prev) => ({
                ...prev,
                category: newVal || undefined,
                page: 1,
              }),
            });
          }}
          placeholder="Select category"
          className="w-[200px] bg-white h-9 rounded-none cursor-pointer"
        >
          {categoriesDataLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="animate-spin" />
            </div>
          ) : categoriesDataError ? (
            <p>No categories fetched</p>
          ) : (
            <div className="h-[300px] overflow-y-auto ">
              {dropDownListCategoriesData?.categories?.map((cat: any) => (
                <div>
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.title}
                </SelectItem>
                </div>
              ))}
            </div>
          )}
        </ClearableSelect>
        <Button
          onClick={() => navigate({ to: `/templates/upload` })}
          className="bg-black hover:bg-gray-800 text-white h-9 rounded-none"
        >
          <Upload className="w-4 h-4 mr-2" />
          Upload Templates
        </Button>
      </div>
      {templatesData?.records?.length === 0 ? (
        <div className="flex justify-center items-center h-[calc(100vh-160px)] px-4 mt-12 ">
          <div className="text-center space-y-4">
            {debouncedTitle.trim() ? (
              <p className="text-gray-500 text-lg">No results found</p>
            ) : selectCategory !== "All" ? (
              <div className="flex flex-col">
                <NoTemplatesIcon />
                <p className="text-gray-500 text-base">No templates found</p>
              </div>
            ) : (
              <p className="text-gray-500 text-lg">No templates available</p>
            )}
          </div>
        </div>
      ) : (
        <div className={`h-[calc(100vh-144px)] overflow-y-auto`}>
          {isLoading ? (
            <TemplateGallerySkeleton />
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-3 gap-y-2 items-start pr-1">
                {templatesData?.records?.map((template: any) => (
                  <TemplatePreviewCard template={template} key={template.id} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {!isLoading && templatesData?.records?.length > 0 && (
        <div className="pagination cursor-pointer max-lg:hidden">
          <PaginationComponent
            paginationDetails={templatesData?.pagination_info}
            capturePageNum={capturePageNum}
            captureRowPerItems={captureRowPerItems}
          />
        </div>
      )}
    </div>
  );
}

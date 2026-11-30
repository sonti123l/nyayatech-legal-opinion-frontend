import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";

import { getAllCasesAPI, singleCaseAPI } from "~/http/services/cases";
import { createNewDraft } from "~/http/services/draft-generation";
import { templateFieldFormatter } from "~/lib/constants/draftConstants";
import CaseSelectComponentForDraft from "./dashboard/CaseSelectComponentForDraft";
import CategoryComboBox from "./dashboard/CategoryComboBox";
import SelectedCaseInformationDetails from "./dashboard/SelectedCaseInformationDetails";
import { TemplateComboBox } from "./dashboard/TemplateComboBox";
import { useDebounce } from "~/lib/helpers/debounceHelper";
import { draftPayload } from "~/lib/interfaces/draft/keywordsExtraction";
import { getCaseDocSummary } from "~/http/services/chatbot";
import BackArrow from "../icons/back-arrow";
import { Loader } from "lucide-react";
import { useCategoriesDropdown } from "~/hooks/useCategoriesDropdown";
import { useTemplatesInfiniteAuto } from "~/hooks/useTemplatesDropdown";
import { NoTemplatesIcon } from "../icons/draft-icons/no-template-icon";
import ImagePreviewICon from "../icons/image-preview";

export default function CreateNewDraft() {
  const { id } = useParams({ strict: false });
  const router = useRouter();

  const [template, setTemplate] = useState("");
  const [selectCase, setSelectCase] = useState("");
  const [tempId, setTempId] = useState("");
  const [searchCase, setSearchCase] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const debounceSearchString = useDebounce(searchCase, 400);

  const { categories, categoriesLoading, categoriesIsError, categoriesError } =
    useCategoriesDropdown(!!id || !!selectCase);

  const { templateList, loadMoreRef, isLoading, isFetchingNextPage } =
    useTemplatesInfiniteAuto(selectedCategory);

  const [abortController, setAbortController] =
    useState<AbortController | null>(null);

  if (categoriesIsError) {
    toast.error(categoriesError?.message);
  }
  const {
    isLoading: getCasesListLoader,
    data: getCaseLists,
    isError: casesListApiError,
    error: casesError,
  } = useQuery({
    queryKey: ["cases-list", debounceSearchString],
    queryFn: async () => {
      const queryParams = {
        ...(debounceSearchString && {
          temp_id: encodeURIComponent(debounceSearchString),
        }),
      };
      const response = await getAllCasesAPI(queryParams);
      return response;
    },
    enabled: !id,
    refetchOnWindowFocus: false,
  });

  if (casesListApiError) {
    toast.error(casesError.message);
  }

  const casesData = getCaseLists?.data?.data?.records || [];

  const {
    data: singleCaseDetails,
    isError: singleCaseApiError,
    error: singleCaseError,
  } = useQuery({
    queryKey: ["case-details", selectCase],
    enabled: !!selectCase || !!id,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const response = await singleCaseAPI((selectCase || id) as string);
      return response?.data;
    },
  });

  if (singleCaseApiError) {
    toast.error(singleCaseError.message);
  }

  const {
    data: getCaseDocs,
    isError: docsSummaryisError,
    error: docsSummaryError,
  } = useQuery({
    queryKey: ["case-docs-api", id || selectCase],
    queryFn: async () => {
      const response = await getCaseDocSummary(String(id || selectCase));
      return response?.data;
    },
    enabled: !!id || !!selectCase,
    refetchOnWindowFocus: false,
  });

  if (docsSummaryisError) {
    toast.error(docsSummaryError?.message);
  }
  const { mutate: generateDraftMutation, isPending } = useMutation({
    mutationKey: ["create-new-draft"],
    mutationFn: async (payload: any) => {
      const response = await createNewDraft(payload);
      return response?.data;
    },
    onSuccess: (response: any) => {
      router.navigate({
        to: id
          ? `/generate-draft/${id}/draft/${response.data.document_id}/`
          : `/drafts/${response.data.document_id}/`,
        search: { fields: response.data.id },
      });
    },
    onError: (error) => toast.error(error.message),
  });

  const template_id = templateList?.filter(
    (temp: any) =>
      templateFieldFormatter(temp.title) === templateFieldFormatter(template)
  );

  const handleGenerateDraft = async () => {
    const payload: draftPayload = {
      template_id: template_id?.[0]?.id,
      case_summary: getCaseDocs?.data,
    };
    generateDraftMutation(payload);
  };

  const handleCancel = () => {
    setSelectCase("");
    setSelectedCategory("");
    setTemplate("");
    setTempId("");

    if (abortController) {
      abortController.abort();
    }
  };

  const handleCaseId = (value: string) => {
    setTempId(value);
    const filterTheCase = casesData?.filter(
      (item: any) => item.temp_id === value
    );
    setSelectCase(filterTheCase?.[0]?.id);
  };

  const isGenerateDisabled =
    isPending || (!id && !selectCase) || !selectedCategory || !template;

  return (
    <>
      <div className="flex items-center">
        <Button onClick={() => router.history.back()}>
          <BackArrow />
        </Button>
        <p className="font-bold text-black text-xl">Create New Draft</p>
      </div>

      <SelectedCaseInformationDetails
        id={id || ""}
        selectCase={selectCase}
        singleCaseDetails={singleCaseDetails}
      />

      <div className="mt-2 flex gap-8 justify-evenly items-center ">
        <div className="flex flex-col gap-4">
          <div className="w-[630px] h-[300px]  flex flex-col gap-[10px] border-1 border-gray-200 shadow-sm items-center justify-center">
            {!id && (
              <div className="flex flex-col gap-2">
                <p>Case</p>

                <CaseSelectComponentForDraft
                  handleCaseId={handleCaseId}
                  casesData={casesData}
                  tempId={tempId}
                  loading={getCasesListLoader}
                  onSearchChange={setSearchCase}
                />
              </div>
            )}

            <div className="flex flex-col gap-2">
              <p>Template Category</p>
              <CategoryComboBox
                categories={categories?.categories}
                draftType={selectedCategory}
                setDraftType={setSelectedCategory}
                isLoading={categoriesLoading}
                id={id || ""}
                selectedCase={selectCase || ""}
              />
            </div>

            <div className="flex flex-col gap-2">
              <p>Templates</p>
              <TemplateComboBox
                template={template}
                setTemplate={setTemplate}
                templateList={templateList}
                isLoading={isLoading}
                isFetchingNextPage={isFetchingNextPage}
                loadMoreRef={loadMoreRef}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleCancel}>Clear</Button>
            <Button
              onClick={handleGenerateDraft}
              className="bg-black rounded-none text-white"
              disabled={isGenerateDisabled}
            >
              {isPending ? <Loader className="animate-spin" /> : "Generate"}
            </Button>
          </div>
        </div>
        {(id || selectCase) && selectedCategory && (
          <div>
            {template_id && template_id?.[0]?.cover_page ? (
              <div className="border-1 border-gray-200 shadow-lg">
                <img
                  src={template_id?.[0]?.cover_page}
                  className="w-[300px]"
                />{" "}
              </div>
            ) : template_id.length > 0 && !template_id?.[0]?.cover_page ? (
              <div className="flex flex-col">
                <ImagePreviewICon />
                <p>No preview available for this template right now</p>
              </div>
            ) : (
              !template_id?.[0]?.cover_page &&
              !(template_id.length > 0) && (
                <div className="flex flex-col items-center">
                  <NoTemplatesIcon />
                  <p>Select a template to see the preview </p>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </>
  );
}

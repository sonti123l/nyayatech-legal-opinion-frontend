// ~/components/AppSidebar.tsx
import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { X } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
} from "~/components/ui/sidebar";
import { getDocumentVersions } from "~/http/services/draft-generation";

export function AppSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: (value: boolean) => void;
}) {
  const { draftId } = useParams({ strict: false });
  const { data } = useQuery({
    queryKey: ["draft-versions"],
    queryFn: async () => {
      const res = await getDocumentVersions(draftId || "");
      return res.data.data.records;
    },
  });

  return (
    <>
      {/* Overlay */}
      {open && (
        <div
          onClick={() => onClose}
          className="fixed inset-0 bg-black/30 z-40 transition-opacity duration-300"
        />
      )}

      {/* Sidebar sliding from the right */}
      <Sidebar
        className={`fixed top-0 right-0 z-50 h-full w-[360px] bg-white border-l border-gray-200 shadow-lg transform transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <SidebarHeader className="p-4 border-b flex ">
          <div className="flex flex-row justify-between">
            <h2 className="text-lg font-semibold text-gray-800">
              Quick Actions
            </h2>
            <Button onClick={() => onClose(false)}>
              <X />
            </Button>
          </div>
        </SidebarHeader>

        <SidebarContent className="p-4 space-y-4">
          <SidebarGroup>
            {data?.map((eachRecord: any) => (
              <>
                <p className="text-xl text-black">{data?.title}</p>
                <p>Version No: {data?.version_number}</p>
              </>
            ))}
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-4 border-t text-sm text-gray-500">
          © 2025 LegalDrafts
        </SidebarFooter>
      </Sidebar>
    </>
  );
}

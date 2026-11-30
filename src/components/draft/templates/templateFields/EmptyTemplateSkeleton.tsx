import { Card } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";

export default function TemplateGallerySkeleton({ count = 15 }) {
  return (
    <div className="w-full space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2  lg:grid-cols-3 xl:grid-cols-5 2xl:grid-cols-5 gap-4">
        {Array.from({ length: count }).map((_, i) => (
          <Card
            key={i}
            className="rounded-none border shadow-none overflow-hidden hover:shadow-md transition-shadow duration-200 flex flex-col h-full"
          >
            <div className="h-9 flex justify-between items-center px-3">
              <Skeleton className="h-4 w-35 bg-gray-200" />

              <div className="flex items-center gap-2">
                <Skeleton className="h-6 w-10 rounded-full  bg-gray-200" />
                <Skeleton className="h-8 w-8 rounded-md  bg-gray-200" />
              </div>
            </div>

            <div className="relative h-48 bg-gray-100 group">
              <Skeleton className="w-full h-full  bg-gray-200" />
            </div>

            <div className="px-4 pt-3">
              <Skeleton className="h-4 w-24  bg-gray-200" />
            </div>

            <div className="px-4 pb-3 mt-auto">
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-5 w-52 bg-gray-200" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-24  bg-gray-200 rounded-none" />
          <Skeleton className="h-8 w-8 rounded-md  bg-gray-200 " />
        </div>

        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-24 rounded-md  bg-gray-200" />

          <div className="flex items-center gap-2">
            <Skeleton className="h-10 w-10 rounded-md  bg-gray-200" />
            <Skeleton className="h-10 w-12 rounded-md bg-primary" />
            <Skeleton className="h-10 w-10 rounded-md  bg-gray-200" />
          </div>
        </div>
      </div>
    </div>
  );
}

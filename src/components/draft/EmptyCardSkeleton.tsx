import { EmptyCardSkeletonProps } from "~/lib/interfaces/draft/keywordsExtraction";
import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import { Skeleton } from "../ui/skeleton";

const EmptyCardSkeleton = ({ count = 12 }: EmptyCardSkeletonProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 4xl:grid-cols-4 gap-x-3 gap-y-2">
      {Array.from({ length: count }).map((_, index) => (
        <Card
          key={index}
          className="rounded-none h-40 border-gray-200 flex flex-col"
        >
          <CardHeader className="p-2 h-10 flex justify-between items-center">
            <Skeleton className="h-6 w-32 bg-gray-200 rounded-none" />
            <Skeleton className="h-6 w-20 bg-gray-200 rounded-none" />
          </CardHeader>
          <CardContent className="">
            <Skeleton className="h-14 w-full bg-gray-200 rounded-none" />
          </CardContent>
          <CardFooter className="p-2 flex justify-between items-center">
            <Skeleton className="h-6 w-full bg-gray-200 rounded-none" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );
};

export default EmptyCardSkeleton;

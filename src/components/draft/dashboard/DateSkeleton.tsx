import { Skeleton } from "~/components/ui/skeleton";

const DateSkeleton = () => {
  return (
    <div className="flex justify-between items-center">
      <Skeleton className="h-4 w-28 bg-gray-300 rounded-sm animate-pulse" />
    </div>
  );
};

export default DateSkeleton;

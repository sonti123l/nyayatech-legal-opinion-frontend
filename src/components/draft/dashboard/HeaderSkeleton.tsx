import { Skeleton } from "~/components/ui/skeleton";

const HeaderSkeleton = () => {
  return (
    <div className="flex justify-between items-center px-5 py-4 w-full animate-pulse">

      {/* Left side */}
      <div className="flex items-center gap-4">

        {/* Back icon */}
        <Skeleton className="h-6 w-6 rounded-full bg-gray-300" />

        <div className="flex flex-col gap-2">
          {/* Title */}
          <Skeleton className="h-5 w-64 bg-gray-300 rounded-sm" />

          {/* Case ID */}
          <Skeleton className="h-5 w-40 bg-gray-300 rounded-sm" />
        </div>
      </div>

      {/* Right side buttons */}
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-40 rounded-md bg-gray-300" />
        <Skeleton className="h-10 w-36 rounded-md bg-gray-300" />
      </div>
    </div>
  );
};

export default HeaderSkeleton;

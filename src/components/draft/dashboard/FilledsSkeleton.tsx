import { Skeleton } from "~/components/ui/skeleton";

const FieldSkeleton = ({ count = 6 }: { count?: number }) => {
  return (
    <div className="space-y-4 p-4 animate-pulse">
      {Array.from({ length: count }).map((_, index) => (
        <div 
          key={index} 
          className="border border-gray-200 p-4 rounded-md bg-gray-50 space-y-3"
        >
          {/* Header row */}
          <div className="flex justify-between items-center">
            {/* Label placeholder */}
            <Skeleton className="h-4 w-32 bg-gray-300 rounded-sm" />

            <div className="flex items-center gap-2">
              {/* Icon placeholder */}
              <Skeleton className="h-6 w-6 rounded-full bg-gray-300" />

              {/* "AI" placeholder */}
              <Skeleton className="h-4 w-6 bg-gray-300 rounded-sm" />
            </div>
          </div>

          {/* Input area */}
          <Skeleton className="h-12 w-full bg-gray-300 rounded-sm" />
        </div>
      ))}
    </div>
  );
};

export default FieldSkeleton;

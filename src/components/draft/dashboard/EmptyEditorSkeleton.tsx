import { Skeleton } from "~/components/ui/skeleton";

const EditorSkeleton = () => {
  return (
    <div className="px-10 lg:px-40 py-10 space-y-6 animate-pulse w-full">
      {/* Date */}
      <Skeleton className="h-5 w-full bg-gray-300 rounded-sm" />

      {/* Title (Big Centered Text) */}
      <div className="flex justify-center">
        <Skeleton className="h-10 w-2/3 bg-gray-300 rounded-sm" />
      </div>

      {/* Section Lines */}
      <div className="space-y-3">
        <Skeleton className="h-5 w-full bg-gray-300 rounded-sm" />
        <Skeleton className="h-5 w-5/6 bg-gray-300 rounded-sm" />
        <Skeleton className="h-5 w-4/6 bg-gray-300 rounded-sm" />
        <Skeleton className="h-5 w-3/6 bg-gray-300 rounded-sm" />
      </div>

      {/* Paragraph Blocks */}
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton
            key={i}
            className="h-4 w-full bg-gray-300 rounded-sm"
          />
        ))}
      </div>

      {/* Divider / Gap */}
      <Skeleton className="h-1 w-1/2 bg-gray-300 rounded-sm mx-auto" />

      {/* More Paragraphs */}
      <div className="space-y-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton
            key={i}
            className="h-4 w-[95%] bg-gray-300 rounded-sm"
          />
        ))}
      </div>
    </div>
  );
};

export default EditorSkeleton;

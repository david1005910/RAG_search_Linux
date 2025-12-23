interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circle' | 'rect' | 'card';
}

export default function Skeleton({ className = '', variant = 'rect' }: SkeletonProps) {
  const baseClass = 'animate-pulse bg-gray-200';

  switch (variant) {
    case 'text':
      return <div className={`${baseClass} h-4 rounded ${className}`} />;
    case 'circle':
      return <div className={`${baseClass} rounded-full ${className}`} />;
    case 'card':
      return (
        <div className={`${baseClass} rounded-xl p-6 ${className}`}>
          <div className="space-y-3">
            <div className="h-4 bg-gray-300 rounded w-3/4" />
            <div className="h-4 bg-gray-300 rounded w-1/2" />
            <div className="flex gap-2 mt-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="w-10 h-10 bg-gray-300 rounded-full" />
              ))}
            </div>
          </div>
        </div>
      );
    default:
      return <div className={`${baseClass} rounded ${className}`} />;
  }
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
      <div className="h-5 bg-gray-200 rounded w-2/3 mb-4" />
      <div className="h-3 bg-gray-200 rounded w-1/2 mb-4" />
      <div className="flex gap-2">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="w-10 h-10 bg-gray-200 rounded-full" />
        ))}
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
      <div className="h-5 bg-gray-200 rounded w-1/4 mb-4" />
      <div className="space-y-3">
        {[...Array(rows)].map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="w-8 h-4 bg-gray-200 rounded" />
            <div className="w-10 h-10 bg-gray-200 rounded-full" />
            <div className="flex-1 h-4 bg-gray-200 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

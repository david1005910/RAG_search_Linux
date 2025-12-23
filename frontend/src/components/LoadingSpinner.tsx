interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
  variant?: 'spinner' | 'balls';
}

const getSizeClass = (size: string): string => {
  switch (size) {
    case 'sm':
      return 'w-6 h-6';
    case 'lg':
      return 'w-12 h-12';
    default:
      return 'w-8 h-8';
  }
};

const BALL_COLORS = ['#FBC400', '#69C8F2', '#FF7272', '#AAAAAA', '#B0D840'];

export default function LoadingSpinner({
  size = 'md',
  message,
  variant = 'balls',
}: LoadingSpinnerProps) {
  if (variant === 'spinner') {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <div
          className={`
            ${getSizeClass(size)}
            border-4 border-gray-200 border-t-blue-500
            rounded-full animate-spin
          `}
        />
        {message && (
          <p className="mt-4 text-gray-600 text-sm">{message}</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="flex gap-2">
        {BALL_COLORS.map((color, idx) => (
          <div
            key={idx}
            className="w-8 h-8 rounded-full animate-bounce"
            style={{
              backgroundColor: color,
              animationDelay: `${idx * 0.1}s`,
              animationDuration: '0.6s',
            }}
          />
        ))}
      </div>
      {message && (
        <p className="mt-4 text-gray-600 text-sm animate-pulse">{message}</p>
      )}
    </div>
  );
}

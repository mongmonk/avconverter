interface ProgressBarProps {
    progress: number; // 0-100
    status?: string;
}

export function ProgressBar({ progress, status }: ProgressBarProps) {
    return (
        <div className="w-full">
            {/* Status Text */}
            <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-dark-200">
                    {status || 'Converting...'}
                </span>
                <span className="text-sm font-semibold text-primary-400">
                    {Math.round(progress)}%
                </span>
            </div>

            {/* Progress Track */}
            <div className="relative h-3 rounded-full bg-dark-700 overflow-hidden">
                {/* Progress Fill */}
                <div
                    className="progress-bar absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-primary-600 to-primary-400 transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                />

                {/* Animated Glow */}
                {progress > 0 && progress < 100 && (
                    <div
                        className="absolute top-0 h-full w-8 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"
                        style={{ left: `${Math.max(0, progress - 4)}%` }}
                    />
                )}
            </div>

            {/* Progress Details */}
            <div className="flex justify-between mt-2">
                <span className="text-xs text-dark-500">
                    {progress < 100 ? 'Processing...' : 'Complete!'}
                </span>
                {progress === 100 && (
                    <span className="text-xs text-green-400 flex items-center gap-1">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                            />
                        </svg>
                        Ready to download
                    </span>
                )}
            </div>
        </div>
    );
}

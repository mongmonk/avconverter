import {
    MediaType,
    OutputFormat,
    VIDEO_OUTPUT_OPTIONS,
    IMAGE_OUTPUT_OPTIONS,
} from '../types/converter';

interface FormatSelectorProps {
    mediaType: MediaType;
    selectedFormat: OutputFormat | null;
    onFormatSelect: (format: OutputFormat) => void;
    disabled?: boolean;
}

export function FormatSelector({
    mediaType,
    selectedFormat,
    onFormatSelect,
    disabled = false,
}: FormatSelectorProps) {
    const options = mediaType === 'video' ? VIDEO_OUTPUT_OPTIONS : IMAGE_OUTPUT_OPTIONS;

    return (
        <div className="w-full">
            <h3 className="text-sm font-medium text-dark-300 mb-4">
                Convert to:
            </h3>
            <div className="grid grid-cols-3 gap-3">
                {options.map((option) => (
                    <button
                        key={option.value}
                        onClick={() => onFormatSelect(option.value)}
                        disabled={disabled}
                        className={`
              format-card flex flex-col items-center justify-center py-4
              ${selectedFormat === option.value ? 'selected' : ''}
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
                    >
                        {/* Format Icon */}
                        <div className={`
              w-10 h-10 rounded-lg mb-2 flex items-center justify-center
              ${selectedFormat === option.value
                                ? 'bg-primary-500/20 text-primary-400'
                                : 'bg-dark-700 text-dark-400'}
              transition-all duration-300
            `}>
                            {mediaType === 'video' ? (
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
                                </svg>
                            ) : (
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                                </svg>
                            )}
                        </div>

                        {/* Format Label */}
                        <span className={`
              text-sm font-medium
              ${selectedFormat === option.value ? 'text-primary-400' : 'text-dark-200'}
              transition-colors duration-300
            `}>
                            {option.label}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}

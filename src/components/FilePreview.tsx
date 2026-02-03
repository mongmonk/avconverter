import { FileInfo, formatFileSize } from '../types/converter';

interface FilePreviewProps {
    fileInfo: FileInfo;
    onRemove: () => void;
    disabled?: boolean;
}

export function FilePreview({ fileInfo, onRemove, disabled = false }: FilePreviewProps) {
    const isVideo = fileInfo.type === 'video';

    return (
        <div className="w-full p-4 rounded-xl glass-light border border-dark-600">
            <div className="flex items-center gap-4">
                {/* File Icon / Preview */}
                <div className={`
          flex-shrink-0 w-14 h-14 rounded-lg flex items-center justify-center
          ${isVideo ? 'bg-purple-500/20' : 'bg-blue-500/20'}
        `}>
                    {isVideo ? (
                        <svg className="w-7 h-7 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
                        </svg>
                    ) : (
                        <svg className="w-7 h-7 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                        </svg>
                    )}
                </div>

                {/* File Details */}
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-dark-100 truncate">
                        {fileInfo.name}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                        <span className={`
              px-2 py-0.5 text-xs rounded-full
              ${isVideo ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}
            `}>
                            {isVideo ? 'Video' : 'Image'}
                        </span>
                        <span className="text-xs text-dark-400">
                            {formatFileSize(fileInfo.size)}
                        </span>
                    </div>
                </div>

                {/* Remove Button */}
                <button
                    onClick={onRemove}
                    disabled={disabled}
                    className={`
            flex-shrink-0 p-2 rounded-lg
            hover:bg-dark-600 transition-colors
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
                    aria-label="Remove file"
                >
                    <svg className="w-5 h-5 text-dark-400 hover:text-dark-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
}

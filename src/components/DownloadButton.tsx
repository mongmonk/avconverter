import { useCallback } from 'react';
import { ConversionResult, formatFileSize } from '../types/converter';

interface DownloadButtonProps {
    result: ConversionResult;
    onDownloadComplete?: () => void;
}

export function DownloadButton({ result, onDownloadComplete }: DownloadButtonProps) {
    const handleDownload = useCallback(() => {
        // Create a temporary anchor element
        const link = document.createElement('a');
        link.href = result.url;
        link.download = result.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Notify parent that download completed
        onDownloadComplete?.();
    }, [result, onDownloadComplete]);

    return (
        <div className="w-full space-y-4">
            {/* File Info */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                    <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                    </svg>
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-dark-100 truncate">
                        {result.filename}
                    </p>
                    <p className="text-xs text-dark-400">
                        {formatFileSize(result.size)}
                    </p>
                </div>
            </div>

            {/* Download Button */}
            <button
                onClick={handleDownload}
                className="w-full btn-primary flex items-center justify-center gap-3"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Download File
            </button>
        </div>
    );
}

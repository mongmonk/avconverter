import { useCallback, useState } from 'react';
import {
    FileInfo,
    getMediaType,
    MAX_FILE_SIZE,
    formatFileSize,
    VIDEO_INPUT_FORMATS,
    IMAGE_INPUT_FORMATS,
    ALL_INPUT_FORMATS,
} from '../types/converter';

interface DropZoneProps {
    onFileSelect: (fileInfo: FileInfo) => void;
    disabled?: boolean;
    acceptTypes?: 'all' | 'image' | 'video';
}

export function DropZone({ onFileSelect, disabled = false, acceptTypes = 'all' }: DropZoneProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const getAcceptFormats = useCallback(() => {
        switch (acceptTypes) {
            case 'image':
                return IMAGE_INPUT_FORMATS;
            case 'video':
                return VIDEO_INPUT_FORMATS;
            default:
                return ALL_INPUT_FORMATS;
        }
    }, [acceptTypes]);

    const validateFile = useCallback((file: File): string | null => {
        // Check file size
        if (file.size > MAX_FILE_SIZE) {
            return `File too large. Maximum size is ${formatFileSize(MAX_FILE_SIZE)}.`;
        }

        // Check file type
        const mediaType = getMediaType(file);
        if (!mediaType) {
            return 'Unsupported file format.';
        }

        // Check if file matches acceptTypes
        if (acceptTypes === 'image' && mediaType !== 'image') {
            return 'Please upload an image file (PNG, JPG, WebP).';
        }
        if (acceptTypes === 'video' && mediaType !== 'video') {
            return 'Please upload a video file (MP4, WebM, MKV, MOV).';
        }

        return null;
    }, [acceptTypes]);

    const processFile = useCallback(
        (file: File) => {
            setError(null);

            const validationError = validateFile(file);
            if (validationError) {
                setError(validationError);
                return;
            }

            const mediaType = getMediaType(file)!;
            const fileInfo: FileInfo = {
                file,
                type: mediaType,
                name: file.name,
                size: file.size,
            };

            onFileSelect(fileInfo);
        },
        [onFileSelect, validateFile]
    );

    const handleDragEnter = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) {
            setIsDragging(true);
        }
    }, [disabled]);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(false);

            if (disabled) return;

            const files = e.dataTransfer.files;
            if (files.length > 0) {
                processFile(files[0]);
            }
        },
        [disabled, processFile]
    );

    const handleFileInput = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                processFile(files[0]);
            }
            // Reset input value to allow re-selecting the same file
            e.target.value = '';
        },
        [processFile]
    );

    const acceptFormats = getAcceptFormats().join(',');

    return (
        <div className="w-full">
            <label
                className={`
          drop-zone relative flex flex-col items-center justify-center
          w-full min-h-[280px] p-8 rounded-2xl cursor-pointer
          border-2 border-dashed transition-all duration-300
          ${isDragging ? 'drag-active border-primary-500 bg-primary-500/10' : 'border-dark-600 hover:border-dark-500'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          glass-light
        `}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    className="file-input-hidden"
                    accept={acceptFormats}
                    onChange={handleFileInput}
                    disabled={disabled}
                />

                {/* Upload Icon */}
                <div className={`
          mb-6 p-4 rounded-full 
          ${isDragging ? 'bg-primary-500/20' : 'bg-dark-700'}
          transition-all duration-300
        `}>
                    <svg
                        className={`w-12 h-12 ${isDragging ? 'text-primary-400' : 'text-dark-400'} transition-colors`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.5}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                        />
                    </svg>
                </div>

                {/* Text */}
                <div className="text-center">
                    <p className="text-lg font-medium text-dark-100 mb-2">
                        {isDragging ? 'Drop your file here' : 'Drag & drop your file here'}
                    </p>
                    <p className="text-sm text-dark-400 mb-4">
                        or click to browse
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center">
                        {acceptTypes === 'image' && (
                            <>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">PNG</span>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">JPG</span>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">WebP</span>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">AVIF</span>
                            </>
                        )}
                        {acceptTypes === 'video' && (
                            <>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">MP4</span>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">WebM</span>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">MKV</span>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">MOV</span>
                            </>
                        )}
                        {acceptTypes === 'all' && (
                            <>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">MP4</span>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">WebM</span>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">PNG</span>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">JPG</span>
                                <span className="px-3 py-1 text-xs rounded-full bg-dark-700 text-dark-300">WebP</span>
                            </>
                        )}
                    </div>
                </div>

                {/* File Size Limit */}
                <p className="mt-6 text-xs text-dark-500">
                    Maximum file size: {formatFileSize(MAX_FILE_SIZE)}
                </p>
            </label>

            {/* Error Message */}
            {error && (
                <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                    <p className="text-sm text-red-400 flex items-center gap-2">
                        <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path
                                fillRule="evenodd"
                                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                clipRule="evenodd"
                            />
                        </svg>
                        {error}
                    </p>
                </div>
            )}
        </div>
    );
}

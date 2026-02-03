import { useState, useCallback, useEffect } from 'react';
import { DropZone } from './DropZone';
import { FilePreview } from './FilePreview';
import { ProgressBar } from './ProgressBar';
import { DownloadButton } from './DownloadButton';
import { ImageCropper } from './ImageCropper';
import { useImageProcessor } from '../hooks/useImageProcessor';
import {
    FileInfo,
    ImageFormat,
    IMAGE_OUTPUT_OPTIONS,
    CropArea,
} from '../types/converter';

type ImageTool = 'convert' | 'resize' | 'crop';

export function ImageProcessor() {
    const [activeTool, setActiveTool] = useState<ImageTool>('convert');
    const [selectedFile, setSelectedFile] = useState<FileInfo | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [outputFormat, setOutputFormat] = useState<ImageFormat>('webp');

    // Resize settings
    const [resizeWidth, setResizeWidth] = useState<number>(0);
    const [resizeHeight, setResizeHeight] = useState<number>(0);
    const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);
    const [originalDimensions, setOriginalDimensions] = useState<{ width: number; height: number } | null>(null);

    // Crop settings
    const [showCropper, setShowCropper] = useState(false);
    const [cropArea, setCropArea] = useState<CropArea | null>(null);

    const { status, progress, result, error, processImage, reset, revokeUrl } = useImageProcessor();

    // Create preview URL for selected file
    useEffect(() => {
        if (selectedFile?.file) {
            const url = URL.createObjectURL(selectedFile.file);
            setPreviewUrl(url);

            // Get original dimensions
            const img = new Image();
            img.onload = () => {
                setOriginalDimensions({ width: img.width, height: img.height });
                setResizeWidth(img.width);
                setResizeHeight(img.height);
            };
            img.src = url;

            return () => {
                URL.revokeObjectURL(url);
            };
        }
    }, [selectedFile]);

    const handleFileSelect = useCallback((fileInfo: FileInfo) => {
        setSelectedFile(fileInfo);
        setCropArea(null);
        setShowCropper(false);
        reset();
    }, [reset]);

    const handleRemoveFile = useCallback(() => {
        if (result?.url) {
            revokeUrl(result.url);
        }
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setSelectedFile(null);
        setPreviewUrl(null);
        setCropArea(null);
        setShowCropper(false);
        setOriginalDimensions(null);
        reset();
    }, [result?.url, previewUrl, revokeUrl, reset]);

    const handleWidthChange = useCallback((width: number) => {
        setResizeWidth(width);
        if (maintainAspectRatio && originalDimensions) {
            const ratio = originalDimensions.height / originalDimensions.width;
            setResizeHeight(Math.round(width * ratio));
        }
    }, [maintainAspectRatio, originalDimensions]);

    const handleHeightChange = useCallback((height: number) => {
        setResizeHeight(height);
        if (maintainAspectRatio && originalDimensions) {
            const ratio = originalDimensions.width / originalDimensions.height;
            setResizeWidth(Math.round(height * ratio));
        }
    }, [maintainAspectRatio, originalDimensions]);

    const handleCropComplete = useCallback((croppedAreaPixels: CropArea) => {
        setCropArea(croppedAreaPixels);
        setShowCropper(false);
    }, []);

    const handleProcess = useCallback(async () => {
        if (!selectedFile) return;

        const settings: {
            outputFormat: ImageFormat;
            crop?: CropArea;
            resize?: { width: number; height: number; maintainAspectRatio: boolean };
        } = {
            outputFormat,
        };

        // Add crop if we're in crop mode or have a crop area
        if (activeTool === 'crop' && cropArea) {
            settings.crop = cropArea;
        }

        // Add resize if we're in resize mode
        if (activeTool === 'resize' && originalDimensions) {
            if (resizeWidth !== originalDimensions.width || resizeHeight !== originalDimensions.height) {
                settings.resize = {
                    width: resizeWidth,
                    height: resizeHeight,
                    maintainAspectRatio,
                };
            }
        }

        await processImage(selectedFile.file, settings);
    }, [selectedFile, outputFormat, activeTool, cropArea, resizeWidth, resizeHeight, maintainAspectRatio, originalDimensions, processImage]);

    const handleNewConversion = useCallback(() => {
        handleRemoveFile();
    }, [handleRemoveFile]);

    const isProcessing = status === 'processing';
    const isCompleted = status === 'completed' && result !== null;

    const tools: { id: ImageTool; label: string; icon: React.ReactNode }[] = [
        {
            id: 'convert',
            label: 'Convert',
            icon: (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                </svg>
            ),
        },
        {
            id: 'resize',
            label: 'Resize',
            icon: (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                </svg>
            ),
        },
        {
            id: 'crop',
            label: 'Crop',
            icon: (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 3.75H6A2.25 2.25 0 0 0 3.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0 1 20.25 6v1.5m0 9V18A2.25 2.25 0 0 1 18 20.25h-1.5m-9 0H6A2.25 2.25 0 0 1 3.75 18v-1.5M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                </svg>
            ),
        },
    ];

    return (
        <div className="glass rounded-3xl p-6 sm:p-8 glow">
            {/* Tool Tabs */}
            <div className="flex gap-1 p-1 mb-6 rounded-xl bg-dark-800/50 border border-dark-700">
                {tools.map((tool) => (
                    <button
                        key={tool.id}
                        onClick={() => setActiveTool(tool.id)}
                        className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg 
                                   text-sm font-medium transition-all duration-200
                                   ${activeTool === tool.id
                                ? 'bg-primary-600/20 text-primary-400'
                                : 'text-dark-400 hover:text-dark-200 hover:bg-dark-700/50'
                            }`}
                    >
                        {tool.icon}
                        <span className="hidden sm:inline">{tool.label}</span>
                    </button>
                ))}
            </div>

            {/* No File Selected */}
            {!selectedFile && !isProcessing && !isCompleted && (
                <DropZone onFileSelect={handleFileSelect} acceptTypes="image" />
            )}

            {/* File Selected - Show Options */}
            {selectedFile && !isProcessing && !isCompleted && !showCropper && (
                <div className="space-y-6">
                    <FilePreview
                        fileInfo={selectedFile}
                        onRemove={handleRemoveFile}
                        disabled={isProcessing}
                    />

                    {/* Tool-specific Options */}
                    {activeTool === 'convert' && (
                        <div>
                            <h3 className="text-sm font-medium text-dark-300 mb-4">Output Format:</h3>
                            <div className="grid grid-cols-4 gap-2">
                                {IMAGE_OUTPUT_OPTIONS.map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => setOutputFormat(option.value)}
                                        className={`format-card flex flex-col items-center justify-center py-3
                                            ${outputFormat === option.value ? 'selected' : ''}`}
                                    >
                                        <span className={`text-sm font-medium
                                            ${outputFormat === option.value ? 'text-primary-400' : 'text-dark-200'}`}>
                                            {option.label}
                                        </span>
                                        {option.description && (
                                            <span className="text-xs text-dark-500 mt-1">{option.description}</span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTool === 'resize' && originalDimensions && (
                        <div className="space-y-4">
                            <h3 className="text-sm font-medium text-dark-300">Resize Options:</h3>

                            <div className="flex items-center gap-4">
                                <div className="flex-1">
                                    <label className="block text-xs text-dark-400 mb-1">Width (px)</label>
                                    <input
                                        type="number"
                                        value={resizeWidth}
                                        onChange={(e) => handleWidthChange(Number(e.target.value))}
                                        className="w-full px-3 py-2 bg-dark-800 border border-dark-700 rounded-lg
                                                   text-white focus:border-primary-500 focus:outline-none"
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="block text-xs text-dark-400 mb-1">Height (px)</label>
                                    <input
                                        type="number"
                                        value={resizeHeight}
                                        onChange={(e) => handleHeightChange(Number(e.target.value))}
                                        className="w-full px-3 py-2 bg-dark-800 border border-dark-700 rounded-lg
                                                   text-white focus:border-primary-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={maintainAspectRatio}
                                    onChange={(e) => setMaintainAspectRatio(e.target.checked)}
                                    className="w-4 h-4 rounded border-dark-600 bg-dark-800 
                                               text-primary-500 focus:ring-primary-500"
                                />
                                <span className="text-sm text-dark-300">Maintain aspect ratio</span>
                            </label>

                            <p className="text-xs text-dark-500">
                                Original: {originalDimensions.width} × {originalDimensions.height}px
                            </p>

                            {/* Output Format for Resize */}
                            <div>
                                <h3 className="text-sm font-medium text-dark-300 mb-3">Output Format:</h3>
                                <div className="grid grid-cols-4 gap-2">
                                    {IMAGE_OUTPUT_OPTIONS.map((option) => (
                                        <button
                                            key={option.value}
                                            onClick={() => setOutputFormat(option.value)}
                                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all
                                                ${outputFormat === option.value
                                                    ? 'bg-primary-600 text-white'
                                                    : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                                                }`}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTool === 'crop' && (
                        <div className="space-y-4">
                            {cropArea ? (
                                <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                                    <p className="text-sm text-green-400 flex items-center gap-2">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                                        </svg>
                                        Crop area set: {cropArea.width} × {cropArea.height}px
                                    </p>
                                    <button
                                        onClick={() => setShowCropper(true)}
                                        className="mt-2 text-sm text-primary-400 hover:text-primary-300"
                                    >
                                        Adjust crop area
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setShowCropper(true)}
                                    className="w-full btn-secondary"
                                >
                                    Select Crop Area
                                </button>
                            )}

                            {/* Output Format for Crop */}
                            <div>
                                <h3 className="text-sm font-medium text-dark-300 mb-3">Output Format:</h3>
                                <div className="grid grid-cols-4 gap-2">
                                    {IMAGE_OUTPUT_OPTIONS.map((option) => (
                                        <button
                                            key={option.value}
                                            onClick={() => setOutputFormat(option.value)}
                                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all
                                                ${outputFormat === option.value
                                                    ? 'bg-primary-600 text-white'
                                                    : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                                                }`}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                            <p className="text-sm text-red-400">{error}</p>
                        </div>
                    )}

                    <button
                        onClick={handleProcess}
                        disabled={activeTool === 'crop' && !cropArea}
                        className="w-full btn-primary flex items-center justify-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                        </svg>
                        {activeTool === 'convert' && `Convert to ${outputFormat.toUpperCase()}`}
                        {activeTool === 'resize' && 'Resize Image'}
                        {activeTool === 'crop' && 'Crop Image'}
                    </button>
                </div>
            )}

            {/* Show Cropper */}
            {showCropper && previewUrl && (
                <ImageCropper
                    imageUrl={previewUrl}
                    onCropComplete={handleCropComplete}
                    onCancel={() => setShowCropper(false)}
                />
            )}

            {/* Processing State */}
            {isProcessing && (
                <div className="py-8">
                    <ProgressBar progress={progress} />
                </div>
            )}

            {/* Completed State */}
            {isCompleted && result && (
                <div className="space-y-6">
                    <DownloadButton result={result} />

                    <button
                        onClick={handleNewConversion}
                        className="w-full btn-secondary flex items-center justify-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        Process Another Image
                    </button>
                </div>
            )}
        </div>
    );
}

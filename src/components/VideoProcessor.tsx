import { useState, useCallback, useEffect } from 'react';
import { DropZone } from './DropZone';
import { FilePreview } from './FilePreview';
import { ProgressBar } from './ProgressBar';
import { DownloadButton } from './DownloadButton';
import { VideoSettingsPanel } from './VideoSettingsPanel';
import { useConverter } from '../hooks/useConverter';
import {
    FileInfo,
    VideoFormat,
    VideoSettings,
    VIDEO_OUTPUT_OPTIONS,
    DEFAULT_VIDEO_SETTINGS,
} from '../types/converter';

export function VideoProcessor() {
    const [selectedFile, setSelectedFile] = useState<FileInfo | null>(null);
    const [outputFormat, setOutputFormat] = useState<VideoFormat>('mp4');
    const [videoSettings, setVideoSettings] = useState<VideoSettings>(DEFAULT_VIDEO_SETTINGS);

    const {
        status,
        progress,
        result,
        error,
        isLoaded,
        loadFFmpeg,
        convert,
        reset,
        revokeUrl,
    } = useConverter();

    // Load FFmpeg on mount
    useEffect(() => {
        loadFFmpeg();
    }, [loadFFmpeg]);

    const handleFileSelect = useCallback((fileInfo: FileInfo) => {
        setSelectedFile(fileInfo);
        setOutputFormat('mp4');
        setVideoSettings(DEFAULT_VIDEO_SETTINGS);
        reset();
    }, [reset]);

    const handleRemoveFile = useCallback(() => {
        if (result?.url) {
            revokeUrl(result.url);
        }
        setSelectedFile(null);
        setOutputFormat('mp4');
        setVideoSettings(DEFAULT_VIDEO_SETTINGS);
        reset();
    }, [result?.url, revokeUrl, reset]);

    const handleConvert = useCallback(async () => {
        if (!selectedFile || !outputFormat) return;

        await convert({
            inputFile: selectedFile.file,
            outputFormat,
            videoSettings,
        });
    }, [selectedFile, outputFormat, videoSettings, convert]);

    const handleNewConversion = useCallback(() => {
        handleRemoveFile();
    }, [handleRemoveFile]);

    const isConverting = status === 'converting';
    const isCompleted = status === 'completed' && result !== null;
    const canConvert = selectedFile && outputFormat && isLoaded && !isConverting;

    return (
        <div className="glass rounded-3xl p-6 sm:p-8 glow">
            {/* Loading State */}
            {status === 'loading' && (
                <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-12 h-12 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mb-4" />
                    <p className="text-dark-300">Loading FFmpeg...</p>
                    <p className="text-dark-500 text-xs mt-2">This may take a moment on first load</p>
                </div>
            )}

            {/* Error State */}
            {status === 'error' && !selectedFile && (
                <div className="text-center py-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-red-500/20 mb-4">
                        <svg className="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                        </svg>
                    </div>
                    <p className="text-red-400 mb-2">{error || 'Failed to load FFmpeg'}</p>
                    <button onClick={() => loadFFmpeg()} className="btn-secondary text-sm">
                        Retry
                    </button>
                </div>
            )}

            {/* Ready State - No File Selected */}
            {isLoaded && !selectedFile && status !== 'loading' && (
                <DropZone onFileSelect={handleFileSelect} acceptTypes="video" />
            )}

            {/* File Selected - Show Options */}
            {selectedFile && !isConverting && !isCompleted && (
                <div className="space-y-6">
                    <FilePreview
                        fileInfo={selectedFile}
                        onRemove={handleRemoveFile}
                        disabled={isConverting}
                    />

                    {/* Output Format Selector */}
                    <div>
                        <h3 className="text-sm font-medium text-dark-300 mb-4">Output Format:</h3>
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                            {VIDEO_OUTPUT_OPTIONS.map((option) => (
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

                    {/* Advanced Settings - Not for GIF */}
                    {outputFormat !== 'gif' && (
                        <VideoSettingsPanel
                            settings={videoSettings}
                            onSettingsChange={setVideoSettings}
                        />
                    )}

                    {error && (
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                            <p className="text-sm text-red-400">{error}</p>
                        </div>
                    )}

                    <button
                        onClick={handleConvert}
                        disabled={!canConvert}
                        className="w-full btn-primary flex items-center justify-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                        </svg>
                        Convert to {outputFormat?.toUpperCase() || '...'}
                    </button>
                </div>
            )}

            {/* Converting State */}
            {isConverting && (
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
                        Convert Another Video
                    </button>
                </div>
            )}
        </div>
    );
}

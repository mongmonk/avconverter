// Conversion Types
export type VideoFormat = 'mp4' | 'mkv' | 'webm' | 'mov' | 'gif';
export type ImageFormat = 'png' | 'jpg' | 'webp' | 'avif';
export type OutputFormat = VideoFormat | ImageFormat;

export type MediaType = 'video' | 'image';

// Video conversion settings
export type VideoCodec = 'h264' | 'h265' | 'vp9' | 'copy';
export type ResolutionPreset = '1080p' | '720p' | '480p' | 'original';
export type FPSPreset = '60' | '30' | '24' | 'original';

export interface VideoSettings {
    codec: VideoCodec;
    resolution: ResolutionPreset;
    bitrate: number | 'auto'; // in Mbps
    fps: FPSPreset;
}

// Image processing settings
export interface CropArea {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface ImageSettings {
    resize?: {
        width: number;
        height: number;
        maintainAspectRatio: boolean;
    };
    crop?: CropArea;
    outputFormat: ImageFormat;
}

export interface FileInfo {
    file: File;
    type: MediaType;
    name: string;
    size: number;
    preview?: string;
}

export interface ConversionOptions {
    inputFile: File;
    outputFormat: OutputFormat;
    videoSettings?: VideoSettings;
    imageSettings?: ImageSettings;
}

export interface ConversionResult {
    blob: Blob;
    url: string;
    filename: string;
    size: number;
}

export interface ConversionProgress {
    progress: number; // 0-100
    time?: number;
    speed?: number;
}

export type ConversionStatus =
    | 'idle'
    | 'loading'
    | 'ready'
    | 'converting'
    | 'completed'
    | 'error';

export interface ConverterState {
    status: ConversionStatus;
    progress: number;
    result: ConversionResult | null;
    error: string | null;
    isLoaded: boolean;
}

// Supported formats configuration
export const VIDEO_INPUT_FORMATS = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska'];
export const IMAGE_INPUT_FORMATS = ['image/png', 'image/jpeg', 'image/webp', 'image/avif'];
export const ALL_INPUT_FORMATS = [...VIDEO_INPUT_FORMATS, ...IMAGE_INPUT_FORMATS];

export const VIDEO_OUTPUT_OPTIONS: { value: VideoFormat; label: string; description?: string }[] = [
    { value: 'mp4', label: 'MP4', description: 'Most compatible' },
    { value: 'webm', label: 'WebM', description: 'Web optimized' },
    { value: 'mkv', label: 'MKV', description: 'High quality' },
    { value: 'mov', label: 'MOV', description: 'Apple format' },
    { value: 'gif', label: 'GIF', description: 'Animated' },
];

export const IMAGE_OUTPUT_OPTIONS: { value: ImageFormat; label: string; description?: string }[] = [
    { value: 'png', label: 'PNG', description: 'Lossless' },
    { value: 'jpg', label: 'JPG', description: 'Compressed' },
    { value: 'webp', label: 'WebP', description: 'Modern format' },
    { value: 'avif', label: 'AVIF', description: 'Best compression' },
];

export const VIDEO_CODEC_OPTIONS: { value: VideoCodec; label: string; description: string }[] = [
    { value: 'h264', label: 'H.264', description: 'Most compatible' },
    { value: 'h265', label: 'H.265 (HEVC)', description: 'Better compression' },
    { value: 'vp9', label: 'VP9', description: 'Web optimized' },
    { value: 'copy', label: 'Copy', description: 'No re-encoding' },
];

export const RESOLUTION_OPTIONS: { value: ResolutionPreset; label: string; dimensions: { width: number; height: number } | null }[] = [
    { value: 'original', label: 'Original', dimensions: null },
    { value: '1080p', label: '1080p (FHD)', dimensions: { width: 1920, height: 1080 } },
    { value: '720p', label: '720p (HD)', dimensions: { width: 1280, height: 720 } },
    { value: '480p', label: '480p (SD)', dimensions: { width: 854, height: 480 } },
];

export const FPS_OPTIONS: { value: FPSPreset; label: string }[] = [
    { value: 'original', label: 'Original' },
    { value: '60', label: '60 FPS' },
    { value: '30', label: '30 FPS' },
    { value: '24', label: '24 FPS' },
];

export const DEFAULT_VIDEO_SETTINGS: VideoSettings = {
    codec: 'h264',
    resolution: 'original',
    bitrate: 'auto',
    fps: 'original',
};

// Max file size: 100MB
export const MAX_FILE_SIZE = 100 * 1024 * 1024;

// Utility functions
export function getMediaType(file: File): MediaType | null {
    if (VIDEO_INPUT_FORMATS.includes(file.type)) return 'video';
    if (IMAGE_INPUT_FORMATS.includes(file.type)) return 'image';
    return null;
}

export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function getFileExtension(filename: string): string {
    return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2);
}

export function getOutputFilename(inputName: string, outputFormat: OutputFormat): string {
    const nameWithoutExt = inputName.replace(/\.[^/.]+$/, '');
    return `${nameWithoutExt}.${outputFormat}`;
}

export function isVideoFormat(format: OutputFormat): format is VideoFormat {
    return ['mp4', 'mkv', 'webm', 'mov', 'gif'].includes(format);
}

export function isImageFormat(format: OutputFormat): format is ImageFormat {
    return ['png', 'jpg', 'webp', 'avif'].includes(format);
}

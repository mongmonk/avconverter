import { useState, useRef, useCallback, useEffect } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL, fetchFile } from '@ffmpeg/util';
import {
    ConversionOptions,
    ConversionResult,
    ConverterState,
    OutputFormat,
    VideoSettings,
    getOutputFilename,
    RESOLUTION_OPTIONS,
    DEFAULT_VIDEO_SETTINGS,
} from '../types/converter';

const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';

interface UseConverterReturn extends ConverterState {
    loadFFmpeg: () => Promise<boolean>;
    convert: (options: ConversionOptions) => Promise<ConversionResult | null>;
    reset: () => void;
    revokeUrl: (url: string) => void;
}

export function useConverter(): UseConverterReturn {
    const ffmpegRef = useRef<FFmpeg | null>(null);
    const [state, setState] = useState<ConverterState>({
        status: 'idle',
        progress: 0,
        result: null,
        error: null,
        isLoaded: false,
    });

    // Track blob URLs for cleanup
    const blobUrlsRef = useRef<Set<string>>(new Set());

    // Cleanup function for memory management
    const revokeUrl = useCallback((url: string) => {
        if (url && blobUrlsRef.current.has(url)) {
            URL.revokeObjectURL(url);
            blobUrlsRef.current.delete(url);
        }
    }, []);

    // Cleanup all URLs on unmount
    useEffect(() => {
        return () => {
            blobUrlsRef.current.forEach((url) => {
                URL.revokeObjectURL(url);
            });
            blobUrlsRef.current.clear();
        };
    }, []);

    const loadFFmpeg = useCallback(async (): Promise<boolean> => {
        if (ffmpegRef.current?.loaded) {
            setState((prev) => ({ ...prev, isLoaded: true, status: 'ready' }));
            return true;
        }

        setState((prev) => ({ ...prev, status: 'loading', error: null }));

        try {
            const ffmpeg = new FFmpeg();
            ffmpegRef.current = ffmpeg;

            // Set up progress handler
            ffmpeg.on('progress', ({ progress, time }) => {
                const progressPercent = Math.round(progress * 100);
                setState((prev) => ({
                    ...prev,
                    progress: progressPercent,
                }));
                console.log(`Progress: ${progressPercent}%, Time: ${time}`);
            });

            // Set up log handler for debugging
            ffmpeg.on('log', ({ message }) => {
                console.log('[FFmpeg]', message);
            });

            // Load FFmpeg with toBlobURL to handle CORS
            await ffmpeg.load({
                coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
                wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
            });

            setState((prev) => ({ ...prev, isLoaded: true, status: 'ready' }));
            return true;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to load FFmpeg';
            setState((prev) => ({
                ...prev,
                status: 'error',
                error: errorMessage,
                isLoaded: false,
            }));
            console.error('FFmpeg load error:', error);
            return false;
        }
    }, []);

    const getFFmpegArgs = (
        inputFilename: string,
        outputFilename: string,
        outputFormat: OutputFormat,
        videoSettings?: VideoSettings
    ): string[] => {
        const baseArgs = ['-i', inputFilename];
        const settings = videoSettings || DEFAULT_VIDEO_SETTINGS;

        switch (outputFormat) {
            // Video formats with advanced settings
            case 'mp4': {
                const args = [...baseArgs];

                // Codec
                if (settings.codec === 'copy') {
                    args.push('-c:v', 'copy', '-c:a', 'copy');
                } else if (settings.codec === 'h264') {
                    args.push('-c:v', 'libx264', '-preset', 'medium');
                } else if (settings.codec === 'h265') {
                    args.push('-c:v', 'libx265', '-preset', 'medium');
                } else if (settings.codec === 'vp9') {
                    // VP9 is not ideal for MP4, but we'll allow it
                    args.push('-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '0');
                }

                // Resolution
                if (settings.resolution !== 'original') {
                    const res = RESOLUTION_OPTIONS.find(r => r.value === settings.resolution);
                    if (res?.dimensions) {
                        args.push('-vf', `scale=${res.dimensions.width}:${res.dimensions.height}`);
                    }
                }

                // Bitrate
                if (settings.bitrate !== 'auto') {
                    args.push('-b:v', `${settings.bitrate}M`);
                }

                // FPS
                if (settings.fps !== 'original') {
                    args.push('-r', settings.fps);
                }

                args.push('-c:a', 'aac', outputFilename);
                return args;
            }

            case 'mkv': {
                const args = [...baseArgs];
                if (settings.codec === 'copy') {
                    args.push('-c:v', 'copy', '-c:a', 'copy');
                } else {
                    args.push('-c:v', 'libx264', '-preset', 'medium');
                    if (settings.resolution !== 'original') {
                        const res = RESOLUTION_OPTIONS.find(r => r.value === settings.resolution);
                        if (res?.dimensions) {
                            args.push('-vf', `scale=${res.dimensions.width}:${res.dimensions.height}`);
                        }
                    }
                    if (settings.bitrate !== 'auto') {
                        args.push('-b:v', `${settings.bitrate}M`);
                    }
                    if (settings.fps !== 'original') {
                        args.push('-r', settings.fps);
                    }
                    args.push('-c:a', 'copy');
                }
                args.push(outputFilename);
                return args;
            }

            case 'webm': {
                const args = [...baseArgs];
                // Use libvpx (VP8) with realtime settings and SINGLE THREADING to prevent OOM
                // -threads 1 is critical for WASM stability on larger files
                // -lag-in-frames 0 reduces memory buffer
                args.push(
                    '-c:v', 'libvpx',
                    '-deadline', 'realtime',
                    '-cpu-used', '5',
                    '-b:v', '1M',
                    '-threads', '1',
                    '-lag-in-frames', '0'
                );
                if (settings.resolution !== 'original') {
                    const res = RESOLUTION_OPTIONS.find(r => r.value === settings.resolution);
                    if (res?.dimensions) {
                        args.push('-vf', `scale=${res.dimensions.width}:${res.dimensions.height}`);
                    }
                }
                if (settings.fps !== 'original') {
                    args.push('-r', settings.fps);
                }
                args.push('-c:a', 'libopus', outputFilename);
                return args;
            }

            case 'mov': {
                const args = [...baseArgs];
                args.push('-c:v', 'libx264', '-preset', 'medium');
                if (settings.resolution !== 'original') {
                    const res = RESOLUTION_OPTIONS.find(r => r.value === settings.resolution);
                    if (res?.dimensions) {
                        args.push('-vf', `scale=${res.dimensions.width}:${res.dimensions.height}`);
                    }
                }
                if (settings.bitrate !== 'auto') {
                    args.push('-b:v', `${settings.bitrate}M`);
                }
                if (settings.fps !== 'original') {
                    args.push('-r', settings.fps);
                }
                args.push('-c:a', 'aac', outputFilename);
                return args;
            }

            case 'gif':
                return [
                    ...baseArgs,
                    '-vf',
                    'fps=10,scale=480:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse',
                    '-loop',
                    '0',
                    outputFilename,
                ];

            // Image formats
            case 'png':
                return [...baseArgs, '-frames:v', '1', outputFilename];
            case 'jpg':
                return [...baseArgs, '-frames:v', '1', '-q:v', '2', outputFilename];
            case 'webp':
                return [...baseArgs, '-frames:v', '1', '-quality', '80', outputFilename];
            case 'avif':
                // AVIF support may be limited, fallback to high-quality webp-like settings
                return [...baseArgs, '-frames:v', '1', '-c:v', 'libaom-av1', '-crf', '30', outputFilename];
            default:
                return [...baseArgs, outputFilename];
        }
    };

    const convert = useCallback(
        async (options: ConversionOptions): Promise<ConversionResult | null> => {
            const { inputFile, outputFormat, videoSettings } = options;

            if (!ffmpegRef.current?.loaded) {
                setState((prev) => ({
                    ...prev,
                    status: 'error',
                    error: 'FFmpeg is not loaded',
                }));
                return null;
            }

            setState((prev) => ({
                ...prev,
                status: 'converting',
                progress: 0,
                error: null,
                result: null,
            }));

            try {
                const ffmpeg = ffmpegRef.current;

                // Get file extension and create output filename
                const inputExt = inputFile.name.split('.').pop() || 'mp4';
                const inputFilename = `input.${inputExt}`;
                const outputFilename = getOutputFilename('output', outputFormat);

                // Write input file to FFmpeg virtual filesystem
                await ffmpeg.writeFile(inputFilename, await fetchFile(inputFile));

                // Get FFmpeg command arguments based on output format
                const args = getFFmpegArgs(inputFilename, outputFilename, outputFormat, videoSettings);
                console.log('FFmpeg args:', args);

                // Execute FFmpeg command
                await ffmpeg.exec(args);

                // Read the output file
                const data = await ffmpeg.readFile(outputFilename);

                // Determine MIME type
                const mimeTypes: Record<OutputFormat, string> = {
                    mp4: 'video/mp4',
                    mkv: 'video/x-matroska',
                    webm: 'video/webm',
                    mov: 'video/quicktime',
                    gif: 'image/gif',
                    png: 'image/png',
                    jpg: 'image/jpeg',
                    webp: 'image/webp',
                    avif: 'image/avif',
                };

                // Create Blob and URL (copy to standard ArrayBuffer for type compatibility)
                const dataArray = new Uint8Array(data as Uint8Array);
                const blob = new Blob([dataArray.buffer], { type: mimeTypes[outputFormat] });
                const url = URL.createObjectURL(blob);
                blobUrlsRef.current.add(url);

                const result: ConversionResult = {
                    blob,
                    url,
                    filename: getOutputFilename(inputFile.name, outputFormat),
                    size: blob.size,
                };

                // Cleanup virtual filesystem
                await ffmpeg.deleteFile(inputFilename);
                await ffmpeg.deleteFile(outputFilename);

                setState((prev) => ({
                    ...prev,
                    status: 'completed',
                    progress: 100,
                    result,
                }));

                return result;
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Conversion failed';
                setState((prev) => ({
                    ...prev,
                    status: 'error',
                    error: errorMessage,
                    progress: 0,
                }));
                console.error('Conversion error:', error);
                return null;
            }
        },
        []
    );

    const reset = useCallback(() => {
        // Revoke any existing result URL
        if (state.result?.url) {
            revokeUrl(state.result.url);
        }

        setState({
            status: ffmpegRef.current?.loaded ? 'ready' : 'idle',
            progress: 0,
            result: null,
            error: null,
            isLoaded: ffmpegRef.current?.loaded || false,
        });
    }, [state.result?.url, revokeUrl]);

    return {
        ...state,
        loadFFmpeg,
        convert,
        reset,
        revokeUrl,
    };
}

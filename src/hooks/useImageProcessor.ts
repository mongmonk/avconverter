import { useState, useCallback, useRef, useEffect } from 'react';
import { CropArea, ConversionResult, ImageFormat, ImageSettings } from '../types/converter';

interface ImageProcessorState {
    status: 'idle' | 'processing' | 'completed' | 'error';
    progress: number;
    result: ConversionResult | null;
    error: string | null;
}

interface UseImageProcessorReturn extends ImageProcessorState {
    processImage: (file: File, settings: ImageSettings) => Promise<ConversionResult | null>;
    reset: () => void;
    revokeUrl: (url: string) => void;
}

export function useImageProcessor(): UseImageProcessorReturn {
    const [state, setState] = useState<ImageProcessorState>({
        status: 'idle',
        progress: 0,
        result: null,
        error: null,
    });

    const blobUrlsRef = useRef<Set<string>>(new Set());

    const revokeUrl = useCallback((url: string) => {
        if (url && blobUrlsRef.current.has(url)) {
            URL.revokeObjectURL(url);
            blobUrlsRef.current.delete(url);
        }
    }, []);

    useEffect(() => {
        return () => {
            blobUrlsRef.current.forEach((url) => {
                URL.revokeObjectURL(url);
            });
            blobUrlsRef.current.clear();
        };
    }, []);

    const getMimeType = (format: ImageFormat): string => {
        const mimeTypes: Record<ImageFormat, string> = {
            png: 'image/png',
            jpg: 'image/jpeg',
            webp: 'image/webp',
            avif: 'image/avif',
        };
        return mimeTypes[format];
    };

    const cropImage = async (
        imageBitmap: ImageBitmap,
        crop: CropArea
    ): Promise<ImageBitmap> => {
        const canvas = new OffscreenCanvas(crop.width, crop.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Failed to get canvas context');

        ctx.drawImage(
            imageBitmap,
            crop.x,
            crop.y,
            crop.width,
            crop.height,
            0,
            0,
            crop.width,
            crop.height
        );

        return createImageBitmap(canvas);
    };

    const resizeImage = async (
        imageBitmap: ImageBitmap,
        width: number,
        height: number
    ): Promise<ImageBitmap> => {
        const canvas = new OffscreenCanvas(width, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Failed to get canvas context');

        ctx.drawImage(imageBitmap, 0, 0, width, height);
        return createImageBitmap(canvas);
    };

    const convertToFormat = async (
        imageBitmap: ImageBitmap,
        format: ImageFormat
    ): Promise<Blob> => {
        const canvas = new OffscreenCanvas(imageBitmap.width, imageBitmap.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Failed to get canvas context');

        ctx.drawImage(imageBitmap, 0, 0);

        const mimeType = getMimeType(format);
        const quality = format === 'png' ? undefined : 0.9;

        return canvas.convertToBlob({ type: mimeType, quality });
    };

    const processImage = useCallback(
        async (file: File, settings: ImageSettings): Promise<ConversionResult | null> => {
            setState({
                status: 'processing',
                progress: 0,
                result: null,
                error: null,
            });

            try {
                // Load the image
                let imageBitmap = await createImageBitmap(file);
                setState((prev) => ({ ...prev, progress: 20 }));

                // Step 1: Crop (if specified)
                if (settings.crop) {
                    imageBitmap = await cropImage(imageBitmap, settings.crop);
                    setState((prev) => ({ ...prev, progress: 40 }));
                }

                // Step 2: Resize (if specified)
                if (settings.resize) {
                    const { width, height } = settings.resize;
                    imageBitmap = await resizeImage(imageBitmap, width, height);
                    setState((prev) => ({ ...prev, progress: 60 }));
                }

                // Step 3: Convert to output format
                const blob = await convertToFormat(imageBitmap, settings.outputFormat);
                setState((prev) => ({ ...prev, progress: 80 }));

                // Create URL
                const url = URL.createObjectURL(blob);
                blobUrlsRef.current.add(url);

                // Generate output filename
                const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
                const filename = `${nameWithoutExt}.${settings.outputFormat}`;

                const result: ConversionResult = {
                    blob,
                    url,
                    filename,
                    size: blob.size,
                };

                setState({
                    status: 'completed',
                    progress: 100,
                    result,
                    error: null,
                });

                return result;
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Processing failed';
                setState({
                    status: 'error',
                    progress: 0,
                    result: null,
                    error: errorMessage,
                });
                console.error('Image processing error:', error);
                return null;
            }
        },
        []
    );

    const reset = useCallback(() => {
        if (state.result?.url) {
            revokeUrl(state.result.url);
        }
        setState({
            status: 'idle',
            progress: 0,
            result: null,
            error: null,
        });
    }, [state.result?.url, revokeUrl]);

    return {
        ...state,
        processImage,
        reset,
        revokeUrl,
    };
}

import { useState, useCallback } from 'react';
import Cropper, { Area as CropperArea } from 'react-easy-crop';

interface ImageCropperProps {
    imageUrl: string;
    onCropComplete: (croppedAreaPixels: { x: number; y: number; width: number; height: number }) => void;
    onCancel: () => void;
}

type AspectRatioOption = 'free' | '1:1' | '16:9' | '4:3' | '3:2';

const aspectRatios: { value: AspectRatioOption; label: string; ratio?: number }[] = [
    { value: 'free', label: 'Free' },
    { value: '1:1', label: '1:1', ratio: 1 },
    { value: '16:9', label: '16:9', ratio: 16 / 9 },
    { value: '4:3', label: '4:3', ratio: 4 / 3 },
    { value: '3:2', label: '3:2', ratio: 3 / 2 },
];

export function ImageCropper({ imageUrl, onCropComplete, onCancel }: ImageCropperProps) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [aspectRatio, setAspectRatio] = useState<AspectRatioOption>('free');
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<CropperArea | null>(null);

    const onCropChange = useCallback((location: { x: number; y: number }) => {
        setCrop(location);
    }, []);

    const onZoomChange = useCallback((zoom: number) => {
        setZoom(zoom);
    }, []);

    const handleCropComplete = useCallback((_: CropperArea, croppedAreaPixels: CropperArea) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const handleApply = useCallback(() => {
        if (croppedAreaPixels) {
            onCropComplete({
                x: Math.round(croppedAreaPixels.x),
                y: Math.round(croppedAreaPixels.y),
                width: Math.round(croppedAreaPixels.width),
                height: Math.round(croppedAreaPixels.height),
            });
        }
    }, [croppedAreaPixels, onCropComplete]);

    const selectedRatio = aspectRatios.find((a) => a.value === aspectRatio);

    return (
        <div className="space-y-4">
            {/* Cropper Container */}
            <div className="relative w-full h-80 sm:h-96 rounded-xl overflow-hidden bg-dark-900">
                <Cropper
                    image={imageUrl}
                    crop={crop}
                    zoom={zoom}
                    rotation={rotation}
                    aspect={selectedRatio?.ratio}
                    onCropChange={onCropChange}
                    onZoomChange={onZoomChange}
                    onCropComplete={handleCropComplete}
                    classes={{
                        containerClassName: 'rounded-xl',
                    }}
                />
            </div>

            {/* Controls */}
            <div className="space-y-4 p-4 rounded-xl bg-dark-800/50 border border-dark-700">
                {/* Aspect Ratio */}
                <div>
                    <label className="block text-sm font-medium text-dark-300 mb-2">
                        Aspect Ratio
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {aspectRatios.map((option) => (
                            <button
                                key={option.value}
                                onClick={() => setAspectRatio(option.value)}
                                className={`px-3 py-1.5 text-sm rounded-lg transition-all duration-200
                                    ${aspectRatio === option.value
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                                    }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Zoom Slider */}
                <div>
                    <label className="block text-sm font-medium text-dark-300 mb-2">
                        Zoom: {zoom.toFixed(1)}x
                    </label>
                    <input
                        type="range"
                        min={1}
                        max={3}
                        step={0.1}
                        value={zoom}
                        onChange={(e) => setZoom(Number(e.target.value))}
                        className="w-full h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer
                                   accent-primary-500"
                    />
                </div>

                {/* Rotation Slider */}
                <div>
                    <label className="block text-sm font-medium text-dark-300 mb-2">
                        Rotation: {rotation}°
                    </label>
                    <input
                        type="range"
                        min={-180}
                        max={180}
                        step={1}
                        value={rotation}
                        onChange={(e) => setRotation(Number(e.target.value))}
                        className="w-full h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer
                                   accent-primary-500"
                    />
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
                <button
                    onClick={onCancel}
                    className="flex-1 btn-secondary"
                >
                    Cancel
                </button>
                <button
                    onClick={handleApply}
                    className="flex-1 btn-primary"
                    disabled={!croppedAreaPixels}
                >
                    Apply Crop
                </button>
            </div>
        </div>
    );
}

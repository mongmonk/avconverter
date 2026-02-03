import { useState } from 'react';
import {
    VideoSettings,
    VideoCodec,
    ResolutionPreset,
    FPSPreset,
    VIDEO_CODEC_OPTIONS,
    RESOLUTION_OPTIONS,
    FPS_OPTIONS,
    DEFAULT_VIDEO_SETTINGS,
} from '../types/converter';

interface VideoSettingsPanelProps {
    settings: VideoSettings;
    onSettingsChange: (settings: VideoSettings) => void;
}

export function VideoSettingsPanel({ settings, onSettingsChange }: VideoSettingsPanelProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    const handleCodecChange = (codec: VideoCodec) => {
        onSettingsChange({ ...settings, codec });
    };

    const handleResolutionChange = (resolution: ResolutionPreset) => {
        onSettingsChange({ ...settings, resolution });
    };

    const handleBitrateChange = (bitrate: number | 'auto') => {
        onSettingsChange({ ...settings, bitrate });
    };

    const handleFpsChange = (fps: FPSPreset) => {
        onSettingsChange({ ...settings, fps });
    };

    const hasCustomSettings =
        settings.codec !== DEFAULT_VIDEO_SETTINGS.codec ||
        settings.resolution !== DEFAULT_VIDEO_SETTINGS.resolution ||
        settings.bitrate !== DEFAULT_VIDEO_SETTINGS.bitrate ||
        settings.fps !== DEFAULT_VIDEO_SETTINGS.fps;

    return (
        <div className="rounded-xl border border-dark-700 overflow-hidden">
            {/* Header - Always visible */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between p-4 bg-dark-800/50 
                           hover:bg-dark-700/50 transition-colors duration-200"
            >
                <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-dark-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                    <span className="text-sm font-medium text-dark-200">Advanced Settings</span>
                    {hasCustomSettings && (
                        <span className="px-2 py-0.5 text-xs rounded-full bg-primary-500/20 text-primary-400">
                            Customized
                        </span>
                    )}
                </div>
                <svg
                    className={`w-5 h-5 text-dark-400 transition-transform duration-200
                               ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                </svg>
            </button>

            {/* Expanded Content */}
            {isExpanded && (
                <div className="p-4 space-y-5 bg-dark-800/30 border-t border-dark-700">
                    {/* Video Codec */}
                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                            Video Codec
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {VIDEO_CODEC_OPTIONS.map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => handleCodecChange(option.value)}
                                    className={`px-3 py-2 rounded-lg text-sm transition-all
                                        ${settings.codec === option.value
                                            ? 'bg-primary-600 text-white'
                                            : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                                        }`}
                                >
                                    <div className="font-medium">{option.label}</div>
                                    <div className="text-xs opacity-70">{option.description}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Resolution */}
                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                            Resolution
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {RESOLUTION_OPTIONS.map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => handleResolutionChange(option.value)}
                                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all
                                        ${settings.resolution === option.value
                                            ? 'bg-primary-600 text-white'
                                            : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                                        }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Bitrate */}
                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                            Bitrate: {settings.bitrate === 'auto' ? 'Auto' : `${settings.bitrate} Mbps`}
                        </label>
                        <div className="flex items-center gap-4">
                            <input
                                type="range"
                                min={1}
                                max={50}
                                step={1}
                                value={settings.bitrate === 'auto' ? 10 : settings.bitrate}
                                onChange={(e) => handleBitrateChange(Number(e.target.value))}
                                className="flex-1 h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer
                                           accent-primary-500"
                            />
                            <button
                                onClick={() => handleBitrateChange('auto')}
                                className={`px-3 py-1 text-sm rounded-lg transition-all
                                    ${settings.bitrate === 'auto'
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                                    }`}
                            >
                                Auto
                            </button>
                        </div>
                    </div>

                    {/* Frame Rate */}
                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">
                            Frame Rate
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {FPS_OPTIONS.map((option) => (
                                <button
                                    key={option.value}
                                    onClick={() => handleFpsChange(option.value)}
                                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all
                                        ${settings.fps === option.value
                                            ? 'bg-primary-600 text-white'
                                            : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                                        }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Reset Button */}
                    {hasCustomSettings && (
                        <button
                            onClick={() => onSettingsChange(DEFAULT_VIDEO_SETTINGS)}
                            className="text-sm text-dark-400 hover:text-dark-200 transition-colors"
                        >
                            Reset to defaults
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

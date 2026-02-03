import { useState } from 'react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { Header } from './components/Header';
import { ImageProcessor } from './components/ImageProcessor';
import { VideoProcessor } from './components/VideoProcessor';
import { InstallPrompt } from './components/InstallPrompt';
import { TabId } from './components/TabNavigation';

function AppContent() {
    const [activeTab, setActiveTab] = useState<TabId>('image');
    const { isDark } = useTheme();

    return (
        <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'gradient-bg' : 'gradient-bg-light'}`}>
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-1/4 -left-1/4 w-96 h-96 rounded-full blur-3xl transition-colors duration-300
                    ${isDark ? 'bg-primary-500/10' : 'bg-primary-400/20'}`} />
                <div className={`absolute bottom-1/4 -right-1/4 w-96 h-96 rounded-full blur-3xl transition-colors duration-300
                    ${isDark ? 'bg-primary-600/10' : 'bg-primary-500/20'}`} />
            </div>

            {/* Main Content */}
            <div className="relative z-10 w-full max-w-2xl mx-auto px-4 py-8 sm:py-12">
                <Header activeTab={activeTab} onTabChange={setActiveTab} />

                {/* Tab Content */}
                <div className="mt-6">
                    {activeTab === 'image' && <ImageProcessor />}
                    {activeTab === 'video' && <VideoProcessor />}
                </div>

                {/* Footer */}
                <footer className={`text-center mt-8 text-xs transition-colors duration-300
                    ${isDark ? 'text-dark-500' : 'text-gray-500'}`}>
                    <p>Powered by FFmpeg.wasm • All processing happens in your browser</p>
                    {typeof crossOriginIsolated !== 'undefined' && !crossOriginIsolated && (
                        <p className="mt-2 text-yellow-500/70">
                            ⚠️ SharedArrayBuffer not available. Performance may be reduced.
                        </p>
                    )}
                </footer>
            </div>

            {/* PWA Install Banner */}
            <InstallPrompt />
        </div>
    );
}

function App() {
    return (
        <ThemeProvider>
            <AppContent />
        </ThemeProvider>
    );
}

export default App;

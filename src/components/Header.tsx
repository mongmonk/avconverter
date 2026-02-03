import { ThemeToggle } from './ThemeToggle';
import { TabNavigation, TabId } from './TabNavigation';

interface HeaderProps {
    activeTab: TabId;
    onTabChange: (tabId: TabId) => void;
}

export function Header({ activeTab, onTabChange }: HeaderProps) {
    return (
        <header className="text-center mb-8">
            {/* Logo & Title */}
            <div className="flex items-center justify-center gap-3 mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl 
                                bg-primary-500/20 glow-sm">
                    <svg className="w-6 h-6 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                    </svg>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white dark:text-white">
                    AV Converter
                </h1>
            </div>

            {/* Navigation Row */}
            <div className="flex items-center justify-center gap-4">
                <TabNavigation activeTab={activeTab} onTabChange={onTabChange} />
                <ThemeToggle />
            </div>

            {/* Subtitle */}
            <p className="mt-4 text-dark-400 text-sm max-w-md mx-auto">
                Convert, resize, and crop media directly in your browser. No uploads, completely private.
            </p>
        </header>
    );
}

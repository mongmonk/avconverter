import { ReactNode } from 'react';

type TabId = 'image' | 'video';

interface Tab {
    id: TabId;
    label: string;
    icon: ReactNode;
}

interface TabNavigationProps {
    activeTab: TabId;
    onTabChange: (tabId: TabId) => void;
}

const tabs: Tab[] = [
    {
        id: 'image',
        label: 'Image Tools',
        icon: (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
            </svg>
        ),
    },
    {
        id: 'video',
        label: 'Video Tools',
        icon: (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
            </svg>
        ),
    },
];

export function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
    return (
        <div className="relative flex gap-1 p-1 rounded-xl bg-dark-800/50 dark:bg-dark-800/50 
                        border border-dark-700 dark:border-dark-700">
            {/* Active Tab Indicator */}
            <div
                className="absolute top-1 bottom-1 bg-primary-600/20 rounded-lg transition-all duration-300 ease-out"
                style={{
                    left: activeTab === 'image' ? '4px' : '50%',
                    width: 'calc(50% - 4px)',
                }}
            />

            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`relative z-10 flex items-center justify-center gap-2 px-4 py-2.5 
                               rounded-lg font-medium text-sm transition-all duration-300
                               ${activeTab === tab.id
                            ? 'text-primary-400'
                            : 'text-dark-400 hover:text-dark-200'
                        }`}
                >
                    {tab.icon}
                    <span className="hidden sm:inline">{tab.label}</span>
                </button>
            ))}
        </div>
    );
}

export type { TabId };

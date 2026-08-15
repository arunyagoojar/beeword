import React from 'react';
import { Calendar, Brain, BookOpen, BarChart3, Layers } from 'lucide-react';
import { sound } from '../utils/soundEffects';

export default function BottomNav({ activeTab, onChangeTab, reviewCount = 0 }) {
  const navItems = [
    {
      id: 'today',
      label: 'Today',
      icon: Calendar,
      badge: reviewCount > 0 ? reviewCount : null
    },
    {
      id: 'quizzes',
      label: 'Arena',
      icon: Brain
    },
    {
      id: 'lexicon',
      label: 'Vault',
      icon: BookOpen
    },
    {
      id: 'analytics',
      label: 'Progress',
      icon: BarChart3
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 max-w-[440px] md:max-w-[460px] mx-auto bg-[#F4EFEA]/95 backdrop-blur-lg border-t border-[var(--border-light)] px-4 py-2.5">
      <div className="grid grid-cols-4 gap-2">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                sound.playClick();
                onChangeTab(item.id);
              }}
              className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all ${
                isActive
                  ? 'bg-[#1C1C1C] text-white shadow-sm font-bold'
                  : 'text-[#736E67] hover:text-[#191919] font-medium'
              }`}
            >
              <div className="relative">
                <Icon className="w-4 h-4" />
                {item.badge && (
                  <span className="absolute -top-1.5 -right-2 px-1.5 bg-[#E66847] text-[9px] font-black text-white rounded-full min-w-[15px] text-center shadow-sm">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

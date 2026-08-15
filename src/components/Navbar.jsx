import React from 'react';
import { Flame, Settings as SettingsIcon } from 'lucide-react';
import { sound } from '../utils/soundEffects';

export default function Navbar({ 
  stats, 
  onOpenStreak,
  onOpenSettings 
}) {
  return (
    <header className="w-full px-5 py-4 flex items-center justify-between transition-all">
      {/* Brand */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-[#98A753] flex items-center justify-center text-[#1E2606] shadow-sm">
          <span className="font-extrabold text-sm tracking-tighter">🌱</span>
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tight text-[#191919] font-display flex items-baseline gap-0.5">
            beeword<span className="w-1.5 h-1.5 rounded-full bg-[#F5CF47] inline-block ml-0.5" />
          </h1>
        </div>
      </div>

      {/* Right controls: Streak pill + Avatar bubble */}
      <div className="flex items-center gap-2.5">
        {/* Streak Button */}
        <button
          onClick={() => {
            sound.playClick();
            onOpenStreak();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-[var(--border-light)] text-[#191919] text-xs font-bold shadow-sm hover:scale-105 transition-transform"
          title="View study streak calendar"
        >
          <Flame className="w-3.5 h-3.5 text-[#E66847] fill-[#E66847]" />
          <span>{stats.streak || 3}d</span>
        </button>

        {/* User Profile Avatar / Settings */}
        <button
          onClick={() => {
            sound.playClick();
            onOpenSettings();
          }}
          className="w-9 h-9 rounded-full overflow-hidden border-2 border-white shadow-sm flex items-center justify-center bg-[#FF7B92] hover:scale-105 transition-transform"
          title="App Settings"
        >
          <img 
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80" 
            alt="Profile"
            className="w-full h-full object-cover"
          />
        </button>
      </div>
    </header>
  );
}

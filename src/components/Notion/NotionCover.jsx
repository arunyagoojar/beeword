import React from 'react';

export default function NotionCover({ 
  icon = '🌱', 
  title = 'Untitled', 
  description, 
  coverUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
  showCover = true 
}) {
  return (
    <div className="w-full">
      {/* Cover Banner */}
      {showCover && (
        <div className="w-full h-36 md:h-48 overflow-hidden relative bg-gradient-to-r from-slate-200 via-indigo-100 to-amber-100 dark:from-slate-800 dark:via-indigo-950 dark:to-slate-900">
          {coverUrl && (
            <img 
              src={coverUrl} 
              alt="Page cover"
              className="w-full h-full object-cover opacity-90 dark:opacity-60"
            />
          )}
        </div>
      )}

      {/* Page Header with Icon and Title */}
      <div className={`px-5 md:px-12 ${showCover ? '-mt-9' : 'pt-6'} mb-6`}>
        {/* Large Emoji Icon */}
        <div className="w-16 h-16 rounded-xl bg-[var(--bg-card)] border border-[var(--border-light)] shadow-sm flex items-center justify-center text-3xl select-none mb-3">
          {icon}
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-4xl font-black text-[var(--text-main)] tracking-tight leading-tight">
          {title}
        </h1>

        {/* Description */}
        {description && (
          <p className="text-sm text-[var(--text-muted)] mt-1.5 leading-relaxed font-sans max-w-2xl">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

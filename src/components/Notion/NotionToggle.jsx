import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { sound } from '../../utils/soundEffects';

export default function NotionToggle({ 
  title, 
  children, 
  defaultOpen = false,
  className = '' 
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const handleToggle = () => {
    sound.playClick();
    setIsOpen(!isOpen);
  };

  return (
    <div className={`my-1.5 ${className}`}>
      <div 
        onClick={handleToggle}
        className="notion-toggle-summary flex items-center gap-1.5 cursor-pointer py-1 px-1 rounded hover:bg-[var(--bg-hover)] transition-colors"
      >
        <ChevronRight 
          className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-200 ${
            isOpen ? 'rotate-90 text-[var(--text-main)]' : ''
          }`} 
        />
        <span className="font-semibold text-sm select-none">{title}</span>
      </div>

      {isOpen && (
        <div className="pl-6 pt-1 pb-2 space-y-1.5 animate-fadeIn">
          {children}
        </div>
      )}
    </div>
  );
}

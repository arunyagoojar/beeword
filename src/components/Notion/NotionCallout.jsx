import React from 'react';

export default function NotionCallout({ 
  icon = '💡', 
  color = 'gray', 
  title, 
  children,
  className = '' 
}) {
  const colorMap = {
    gray: 'bg-[var(--callout-gray)] text-[var(--callout-gray-text)]',
    brown: 'bg-[var(--callout-brown)] text-[var(--callout-brown-text)]',
    orange: 'bg-[var(--callout-orange)] text-[var(--callout-orange-text)]',
    yellow: 'bg-[var(--callout-yellow)] text-[var(--callout-yellow-text)]',
    green: 'bg-[var(--callout-green)] text-[var(--callout-green-text)]',
    blue: 'bg-[var(--callout-blue)] text-[var(--callout-blue-text)]',
    purple: 'bg-[var(--callout-purple)] text-[var(--callout-purple-text)]',
    pink: 'bg-[var(--callout-pink)] text-[var(--callout-pink-text)]',
    red: 'bg-[var(--callout-red)] text-[var(--callout-red-text)]'
  };

  const styleClass = colorMap[color] || colorMap.gray;

  return (
    <div className={`notion-callout ${styleClass} ${className}`}>
      <div className="notion-callout-icon">{icon}</div>
      <div className="flex-1 min-w-0">
        {title && <div className="font-semibold mb-0.5">{title}</div>}
        <div className="text-[13.5px] leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

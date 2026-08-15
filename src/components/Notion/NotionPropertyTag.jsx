import React from 'react';

export default function NotionPropertyTag({ label, color = 'gray', className = '' }) {
  const colorMap = {
    gray: 'bg-[var(--tag-gray-bg)] text-[var(--tag-gray-text)]',
    brown: 'bg-[var(--tag-brown-bg)] text-[var(--tag-brown-text)]',
    orange: 'bg-[var(--tag-orange-bg)] text-[var(--tag-orange-text)]',
    yellow: 'bg-[var(--tag-yellow-bg)] text-[var(--tag-yellow-text)]',
    green: 'bg-[var(--tag-green-bg)] text-[var(--tag-green-text)]',
    blue: 'bg-[var(--tag-blue-bg)] text-[var(--tag-blue-text)]',
    purple: 'bg-[var(--tag-purple-bg)] text-[var(--tag-purple-text)]',
    pink: 'bg-[var(--tag-pink-bg)] text-[var(--tag-pink-text)]',
    red: 'bg-[var(--tag-red-bg)] text-[var(--tag-red-text)]'
  };

  const tagStyle = colorMap[color] || colorMap.gray;

  return (
    <span className={`notion-tag ${tagStyle} ${className}`}>
      {label}
    </span>
  );
}

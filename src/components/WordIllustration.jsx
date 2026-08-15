import React from 'react';

/**
 * Hand-drawn black-and-white ink sketches in the notion.com website art style.
 */
export default function WordIllustration({ type = 'sprout', className = 'w-12 h-12', strokeColor = 'currentColor' }) {
  switch (type) {
    case 'sprout':
    case 'seedling':
      return (
        <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Ground stroke */}
          <path d="M6 42C18 41 30 43 42 42" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
          {/* Stem with organic curve */}
          <path d="M24 41C24 30 23 20 25 10" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
          {/* Left leaf */}
          <path d="M24 26C16 25 10 20 11 12C17 12 23 18 24 22" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Right leaf */}
          <path d="M25 18C33 16 38 10 36 3C29 4 25 11 25 15" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Sun sparkle */}
          <path d="M38 24L41 21M41 27L38 30" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'flower':
    case 'tulip':
      return (
        <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Stem */}
          <path d="M24 42C23 32 25 24 24 16" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
          {/* Leaf */}
          <path d="M24 30C32 28 36 22 34 16C28 18 25 24 24 28" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Tulip Bloom */}
          <path d="M14 14C14 22 24 24 24 24C24 24 34 22 34 14C34 7 30 7 24 12C18 7 14 7 14 14Z" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Center petal line */}
          <path d="M24 12V24" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'dog':
    case 'puppy':
      return (
        <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Head & Body sketch */}
          <path d="M12 28C10 24 11 16 16 12C21 8 28 8 32 12C36 16 38 22 36 28C34 34 30 38 24 38C18 38 14 34 12 28Z" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Floppy Left Ear */}
          <path d="M14 14C10 16 6 22 8 27C10 28 13 26 13 22" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Floppy Right Ear */}
          <path d="M34 14C38 16 42 22 40 27C38 28 35 26 35 22" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Eyes */}
          <circle cx="19" cy="20" r="1.8" fill={strokeColor} />
          <circle cx="29" cy="20" r="1.8" fill={strokeColor} />
          {/* Snout & Nose */}
          <ellipse cx="24" cy="26" rx="2.5" ry="1.8" fill={strokeColor} />
          <path d="M24 28V31M21 31C22.5 32.5 25.5 32.5 27 31" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'lightning':
    case 'zap':
      return (
        <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M27 4L11 26H25L21 44L37 22H23L27 4Z" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 14L5 12M39 34L43 36M41 12L45 10" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'eye':
    case 'look':
      return (
        <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6 24C12 14 36 14 42 24C36 34 12 34 6 24Z" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24" cy="24" r="6" stroke={strokeColor} strokeWidth="2" />
          <circle cx="24" cy="24" r="2.5" fill={strokeColor} />
          <path d="M24 8V12M12 11L14 14M36 11L34 14" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'balance':
    case 'scale':
      return (
        <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M24 6V42M14 42H34" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M8 14H40" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
          {/* Left Pan */}
          <path d="M8 14L4 26H18L14 14" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Right Pan */}
          <path d="M40 14L34 26H46L40 14" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'feather':
    case 'quill':
      return (
        <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M40 6C30 8 16 18 10 32L6 42L16 38C30 32 40 18 42 8C42 8 41 6 40 6Z" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 36L34 14" stroke={strokeColor} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22 26L18 24M28 20L24 18M34 14L30 12" stroke={strokeColor} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'umbrella':
    case 'shield':
    default:
      return (
        <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6 26C6 15 14 7 24 7C34 7 42 15 42 26C36 24 30 26 24 24C18 26 12 24 6 26Z" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 7V36C24 39 21 42 18 42C15 42 13 40 13 38" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 4V7" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

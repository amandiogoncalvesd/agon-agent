import React from 'react';

interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}

const sizeClasses = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-14 h-14 text-lg',
  '2xl': 'w-24 h-24 text-2xl'
};

export default function Avatar({ src, name = '', size = 'md', className = '' }: AvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  if (src && src.trim() !== '') {
    return (
      <img
        src={src}
        alt={name}
        className={`rounded-full object-cover border border-[#C89B3C]/30 ${sizeClasses[size]} ${className}`}
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = 'none';
        }}
      />
    );
  }

  return (
    <div
      className={`rounded-full flex items-center justify-center font-serif font-bold text-[#0A2E5D] bg-gradient-to-br from-[#C89B3C] to-[#E5C158] border-2 border-white shadow-sm ${sizeClasses[size]} ${className}`}
      title={name}
    >
      {initial}
    </div>
  );
}

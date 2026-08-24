import React from 'react';

export const SKMP_LOGO_URL =
  'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgYVyl_qKknZ3_eiUbvgojY6Y3OiP28frcG3qy92a9yH5jt776tl5293zJX7Adg6-hvQYW5gLILFL-BXnte2ZkXw3Hdtl3MYQqWTV4_L6UbCsBIVVWieiyipL4Dbp33EIrrcXgxX-qLLFKZ/s1600/logo+skmp+warna+stroke.png';

interface SKMPLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  withStroke?: boolean;
  alt?: string;
}

export const SKMPLogo: React.FC<SKMPLogoProps> = ({
  className = '',
  size = 'md',
  alt = 'Lencana Rasmi SK Merbau Pulas, Kedah',
}) => {
  const sizeMap = {
    sm: 'w-7 h-8',
    md: 'w-12 h-14',
    lg: 'w-16 h-18',
    xl: 'w-24 h-28',
    '2xl': 'w-36 h-40',
    full: 'w-full h-full',
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none shrink-0 ${sizeMap[size]} ${className}`}
      title="Lencana Rasmi SK Merbau Pulas, Kedah"
    >
      <img
        src={SKMP_LOGO_URL}
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain filter drop-shadow-sm pointer-events-none"
        loading="eager"
      />
    </div>
  );
};

import React from 'react';

export interface BrandLogoProps {
  variant?: 'horizontal' | 'stacked' | 'mark-only';
  height?: number;
  className?: string;
  alt?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'horizontal',
  height = 42,
  className = '',
  alt = 'Oneallhost',
}) => {
  const getLogoSrc = () => {
    switch (variant) {
      case 'mark-only':
        return '/brand/favicon.png';
      case 'stacked':
      case 'horizontal':
      default:
        return '/brand/logo.png';
    }
  };

  return (
    <img
      src={getLogoSrc()}
      alt={alt}
      style={{
        maxHeight: '100%',
        width: 'auto',
        objectFit: 'contain',
        display: 'inline-block',
        ...(height ? { height: `${height}px` } : {}),
      }}
      className={`select-none ${className}`}
      loading="eager"
    />
  );
};

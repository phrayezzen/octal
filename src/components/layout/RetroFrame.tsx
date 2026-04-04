import type { ReactNode, HTMLAttributes } from 'react';

interface RetroFrameProps {
  children: ReactNode;
  title?: string;
  className?: string;
  showScanlines?: boolean;
}

export function RetroFrame({
  children,
  title,
  className = '',
  showScanlines = false,
}: RetroFrameProps) {
  return (
    <div
      className={`
        relative
        bg-[#2c2137]
        border-8
        border-[#1a1c2c]
        shadow-[8px_8px_0_#1a1c2c,-2px_-2px_0_#566c86_inset,2px_2px_0_#1a1c2c_inset]
        ${className}
      `}
    >
      {title && (
        <div className="absolute -top-4 left-4 px-2 bg-[#2c2137]">
          <span className="text-xs text-[#566c86] uppercase tracking-wider">
            {title}
          </span>
        </div>
      )}
      <div className={`relative ${showScanlines ? 'scanlines' : ''}`}>
        {children}
      </div>
    </div>
  );
}

interface PixelPanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'inset' | 'raised';
}

export function PixelPanel({
  children,
  className = '',
  variant = 'default',
  ...props
}: PixelPanelProps) {
  const variantStyles = {
    default: 'bg-[#1a1c2c] border-4 border-[#566c86]',
    inset: 'bg-[#1a1c2c] shadow-[inset_2px_2px_0_#0a0a0f,inset_-2px_-2px_0_#3a3a4a]',
    raised: 'bg-[#2c2137] border-4 border-[#1a1c2c] shadow-[4px_4px_0_#1a1c2c]',
  };

  return (
    <div className={`${variantStyles[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
}

interface ScreenProps {
  children: ReactNode;
  className?: string;
}

export function Screen({ children, className = '' }: ScreenProps) {
  return (
    <div
      className={`
        bg-[#1a1c2c]
        border-4
        border-[#0a0a0f]
        shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]
        p-4
        ${className}
      `}
    >
      {children}
    </div>
  );
}

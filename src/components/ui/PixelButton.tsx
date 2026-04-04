import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { playClick } from '../../utils/sound';

interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
}

const variantStyles = {
  primary: 'bg-[#41a6f6] hover:bg-[#73eff7] text-[#1a1c2c] border-[#1a1c2c]',
  secondary: 'bg-[#566c86] hover:bg-[#94b0c2] text-[#f4f4f4] border-[#1a1c2c]',
  danger: 'bg-[#b13e53] hover:bg-[#ef7d57] text-[#f4f4f4] border-[#1a1c2c]',
  success: 'bg-[#38b764] hover:bg-[#a7f070] text-[#1a1c2c] border-[#1a1c2c]',
};

const sizeStyles = {
  sm: 'px-3 py-1 text-[10px]',
  md: 'px-4 py-2 text-xs',
  lg: 'px-6 py-3 text-sm',
};

export const PixelButton = forwardRef<HTMLButtonElement, PixelButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', onClick, children, ...props }, ref) => {
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      playClick();
      onClick?.(e);
    };

    return (
      <button
        ref={ref}
        className={`
          font-['Press_Start_2P']
          border-4
          cursor-pointer
          transition-all
          duration-100
          active:translate-y-1
          active:shadow-none
          disabled:opacity-50
          disabled:cursor-not-allowed
          disabled:active:translate-y-0
          shadow-[4px_4px_0_#1a1c2c]
          ${variantStyles[variant]}
          ${sizeStyles[size]}
          ${className}
        `}
        onClick={handleClick}
        {...props}
      >
        {children}
      </button>
    );
  }
);

PixelButton.displayName = 'PixelButton';

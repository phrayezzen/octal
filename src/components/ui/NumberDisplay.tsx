import type { ReactNode } from 'react';

interface NumberDisplayProps {
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'cyan' | 'green' | 'red' | 'yellow' | 'white';
  className?: string;
}

const sizeStyles = {
  sm: 'text-lg',
  md: 'text-2xl',
  lg: 'text-4xl',
  xl: 'text-6xl',
};

const colorStyles = {
  cyan: 'text-[#73eff7]',
  green: 'text-[#38b764]',
  red: 'text-[#b13e53]',
  yellow: 'text-[#ffcd75]',
  white: 'text-[#f4f4f4]',
};

export function NumberDisplay({
  children,
  size = 'lg',
  color = 'cyan',
  className = '',
}: NumberDisplayProps) {
  return (
    <div
      className={`
        font-['Press_Start_2P']
        ${sizeStyles[size]}
        ${colorStyles[color]}
        drop-shadow-[2px_2px_0_#1a1c2c]
        transition-all
        duration-150
        ${className}
      `}
    >
      {children}
    </div>
  );
}

interface NumberWithLabelProps {
  number: string | number;
  label?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'cyan' | 'green' | 'red' | 'yellow' | 'white';
  subscript?: string;
}

export function NumberWithLabel({
  number,
  label,
  size = 'lg',
  color = 'cyan',
  subscript,
}: NumberWithLabelProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      {label && (
        <span className="text-[10px] text-[#566c86] uppercase tracking-wider">
          {label}
        </span>
      )}
      <NumberDisplay size={size} color={color}>
        {number}
        {subscript && (
          <sub className="text-[0.5em] ml-1 opacity-70">{subscript}</sub>
        )}
      </NumberDisplay>
    </div>
  );
}

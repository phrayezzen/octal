import { playClick } from '../../utils/sound';

interface NumPadProps {
  onDigit: (digit: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  octalOnly?: boolean;
  disabled?: boolean;
}

export function NumPad({
  onDigit,
  onClear,
  onSubmit,
  octalOnly = true,
  disabled = false,
}: NumPadProps) {
  const handleDigit = (digit: string) => {
    if (disabled) return;
    playClick();
    onDigit(digit);
  };

  const handleClear = () => {
    if (disabled) return;
    playClick();
    onClear();
  };

  const handleSubmit = () => {
    if (disabled) return;
    playClick();
    onSubmit();
  };

  // For octal mode, only show 0-7
  // For decimal mode, show 0-9
  const digits = octalOnly
    ? ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'C', '0', '=']
    : ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'C', '0', '='];

  // In octal mode, 8 and 9 are disabled
  const disabledDigits = octalOnly ? ['8', '9'] : [];

  return (
    <div className="grid grid-cols-3 gap-2 max-w-[280px] mx-auto">
      {digits.map((key) => {
        const isDisabled = disabled || disabledDigits.includes(key);
        const isAction = key === 'C' || key === '=';

        let bgColor = 'bg-[#566c86] hover:bg-[#94b0c2]';
        if (key === 'C') {
          bgColor = 'bg-[#b13e53] hover:bg-[#ef7d57]';
        } else if (key === '=') {
          bgColor = 'bg-[#38b764] hover:bg-[#a7f070]';
        } else if (disabledDigits.includes(key)) {
          bgColor = 'bg-[#2c2137] text-[#566c86]';
        }

        return (
          <button
            key={key}
            disabled={isDisabled}
            onClick={() => {
              if (key === 'C') {
                handleClear();
              } else if (key === '=') {
                handleSubmit();
              } else {
                handleDigit(key);
              }
            }}
            className={`
              font-['Press_Start_2P']
              text-lg
              py-5 sm:py-4
              border-4
              border-[#1a1c2c]
              ${bgColor}
              ${isDisabled && !isAction ? 'cursor-not-allowed' : 'cursor-pointer'}
              ${!isDisabled ? 'active:translate-y-1 active:shadow-none' : ''}
              shadow-[4px_4px_0_#1a1c2c]
              transition-all
              duration-100
              ${isAction ? 'text-[#f4f4f4]' : disabledDigits.includes(key) ? '' : 'text-[#1a1c2c]'}
            `}
          >
            {key}
          </button>
        );
      })}
    </div>
  );
}

interface InputDisplayProps {
  value: string;
  placeholder?: string;
  maxLength?: number;
  subscript?: string;
}

export function InputDisplay({
  value,
  placeholder = '?',
  maxLength = 8,
  subscript,
}: InputDisplayProps) {
  const displayValue = value || placeholder;
  const isEmpty = !value;

  return (
    <div className="flex items-baseline justify-center gap-1">
      <div
        className={`
          font-['Press_Start_2P']
          text-4xl
          min-w-[120px]
          text-center
          px-4
          py-3
          bg-[#1a1c2c]
          border-4
          border-[#566c86]
          ${isEmpty ? 'text-[#566c86]' : 'text-[#73eff7]'}
        `}
      >
        {displayValue.slice(0, maxLength)}
        <span className="blink text-[#73eff7]">_</span>
      </div>
      {subscript && (
        <span className="text-lg text-[#566c86]">{subscript}</span>
      )}
    </div>
  );
}

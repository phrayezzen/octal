import type { Difficulty } from '../types/game';

/**
 * Convert a decimal number to its octal string representation.
 */
export function decimalToOctal(decimal: number): string {
  if (decimal < 0) {
    return '-' + Math.abs(decimal).toString(8);
  }
  return decimal.toString(8);
}

/**
 * Convert an octal string to its decimal number representation.
 * Returns NaN if the string is not a valid octal number.
 */
export function octalToDecimal(octal: string): number {
  if (!isValidOctal(octal)) {
    return NaN;
  }
  const isNegative = octal.startsWith('-');
  const absOctal = isNegative ? octal.slice(1) : octal;
  const result = parseInt(absOctal, 8);
  return isNegative ? -result : result;
}

/**
 * Check if a string represents a valid octal number (only digits 0-7).
 */
export function isValidOctal(str: string): boolean {
  if (!str || str.length === 0) return false;
  const toCheck = str.startsWith('-') ? str.slice(1) : str;
  if (toCheck.length === 0) return false;
  return /^[0-7]+$/.test(toCheck);
}

/**
 * Check if a number (or string) contains only valid octal digits.
 * Used for Speed Recognition game.
 */
export function containsOnlyOctalDigits(value: string | number): boolean {
  const str = String(value);
  return /^[0-7]+$/.test(str);
}

/**
 * Generate a random decimal number appropriate for the given difficulty.
 */
export function randomDecimalForDifficulty(difficulty: Difficulty): number {
  const ranges: Record<Difficulty, [number, number]> = {
    easy: [0, 63],      // 0-77 in octal (2 digits max)
    medium: [64, 511],  // 100-777 in octal (3 digits)
    hard: [512, 4095],  // 1000-7777 in octal (4 digits)
  };
  const [min, max] = ranges[difficulty];
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generate a random octal number string for the given difficulty.
 */
export function randomOctalForDifficulty(difficulty: Difficulty): string {
  return decimalToOctal(randomDecimalForDifficulty(difficulty));
}

/**
 * Generate a number string that may or may not be valid octal.
 * For Speed Recognition game.
 */
export function generateMaybeOctal(validProbability: number = 0.5): {
  value: string;
  isValid: boolean;
} {
  const isValid = Math.random() < validProbability;

  if (isValid) {
    // Generate valid octal (1-4 digits)
    const digits = Math.floor(Math.random() * 4) + 1;
    let result = '';
    for (let i = 0; i < digits; i++) {
      // First digit shouldn't be 0 (unless single digit)
      if (i === 0 && digits > 1) {
        result += String(Math.floor(Math.random() * 7) + 1);
      } else {
        result += String(Math.floor(Math.random() * 8));
      }
    }
    return { value: result, isValid: true };
  } else {
    // Generate invalid octal (contains 8 or 9)
    const digits = Math.floor(Math.random() * 4) + 1;
    let result = '';
    let hasInvalidDigit = false;

    for (let i = 0; i < digits; i++) {
      // Ensure at least one digit is 8 or 9
      if (i === digits - 1 && !hasInvalidDigit) {
        result += String(Math.floor(Math.random() * 2) + 8); // 8 or 9
        hasInvalidDigit = true;
      } else if (Math.random() < 0.3 && !hasInvalidDigit) {
        result += String(Math.floor(Math.random() * 2) + 8); // 8 or 9
        hasInvalidDigit = true;
      } else {
        result += String(Math.floor(Math.random() * 10));
      }
    }
    return { value: result, isValid: false };
  }
}

/**
 * Add two octal numbers and return the result in octal.
 */
export function octalAdd(a: string, b: string): string {
  const decA = octalToDecimal(a);
  const decB = octalToDecimal(b);
  return decimalToOctal(decA + decB);
}

/**
 * Subtract two octal numbers (a - b) and return the result in octal.
 */
export function octalSubtract(a: string, b: string): string {
  const decA = octalToDecimal(a);
  const decB = octalToDecimal(b);
  return decimalToOctal(decA - decB);
}

/**
 * Generate an arithmetic problem in octal.
 */
export function generateArithmeticProblem(
  difficulty: Difficulty,
  mode: 'add' | 'subtract' | 'mixed'
): {
  a: string;
  b: string;
  operator: '+' | '-';
  answer: string;
} {
  const operation =
    mode === 'mixed'
      ? Math.random() < 0.5
        ? 'add'
        : 'subtract'
      : mode;

  // Scale down for arithmetic to keep calculations manageable
  const scaledRanges: Record<Difficulty, [number, number]> = {
    easy: [1, 15],     // Small single-digit octal results
    medium: [8, 63],   // Two-digit octal territory
    hard: [32, 255],   // Larger but still reasonable
  };

  const [min, max] = scaledRanges[difficulty];

  let a: number, b: number;

  if (operation === 'add') {
    a = Math.floor(Math.random() * (max - min + 1)) + min;
    b = Math.floor(Math.random() * (max - min + 1)) + min;
  } else {
    // For subtraction, ensure a >= b to avoid negative results
    a = Math.floor(Math.random() * (max - min + 1)) + min;
    b = Math.floor(Math.random() * a) + 1;
  }

  const octalA = decimalToOctal(a);
  const octalB = decimalToOctal(b);
  const answer = operation === 'add'
    ? octalAdd(octalA, octalB)
    : octalSubtract(octalA, octalB);

  return {
    a: octalA,
    b: octalB,
    operator: operation === 'add' ? '+' : '-',
    answer,
  };
}

/**
 * Generate a sequence of random octal numbers for Memory game.
 */
export function generateOctalSequence(length: number, difficulty: Difficulty): string[] {
  return Array.from({ length }, () => randomOctalForDifficulty(difficulty));
}

/**
 * Format an octal number with the 'o' prefix for display.
 */
export function formatOctal(octal: string): string {
  return `${octal}₈`;
}

/**
 * Format a decimal number for display.
 */
export function formatDecimal(decimal: number): string {
  return `${decimal}₁₀`;
}

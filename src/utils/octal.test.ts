import { describe, it, expect } from 'vitest';
import {
  decimalToOctal,
  octalToDecimal,
  isValidOctal,
  containsOnlyOctalDigits,
  octalAdd,
  octalSubtract,
  generateArithmeticProblem,
  randomDecimalForDifficulty,
  randomOctalForDifficulty,
  generateMaybeOctal,
  generateOctalSequence,
  formatOctal,
  formatDecimal,
} from './octal';

describe('decimalToOctal', () => {
  it('converts simple numbers', () => {
    expect(decimalToOctal(0)).toBe('0');
    expect(decimalToOctal(7)).toBe('7');
    expect(decimalToOctal(8)).toBe('10');
    expect(decimalToOctal(10)).toBe('12');
    expect(decimalToOctal(64)).toBe('100');
    expect(decimalToOctal(255)).toBe('377');
  });

  it('handles negative numbers', () => {
    expect(decimalToOctal(-8)).toBe('-10');
    expect(decimalToOctal(-64)).toBe('-100');
  });
});

describe('octalToDecimal', () => {
  it('converts valid octal strings', () => {
    expect(octalToDecimal('0')).toBe(0);
    expect(octalToDecimal('7')).toBe(7);
    expect(octalToDecimal('10')).toBe(8);
    expect(octalToDecimal('12')).toBe(10);
    expect(octalToDecimal('100')).toBe(64);
    expect(octalToDecimal('377')).toBe(255);
  });

  it('returns NaN for invalid octal', () => {
    expect(octalToDecimal('8')).toBeNaN();
    expect(octalToDecimal('9')).toBeNaN();
    expect(octalToDecimal('18')).toBeNaN();
    expect(octalToDecimal('')).toBeNaN();
  });

  it('handles negative octal strings', () => {
    expect(octalToDecimal('-10')).toBe(-8);
    expect(octalToDecimal('-100')).toBe(-64);
  });
});

describe('isValidOctal', () => {
  it('validates octal strings correctly', () => {
    expect(isValidOctal('0')).toBe(true);
    expect(isValidOctal('7')).toBe(true);
    expect(isValidOctal('01234567')).toBe(true);
    expect(isValidOctal('8')).toBe(false);
    expect(isValidOctal('9')).toBe(false);
    expect(isValidOctal('18')).toBe(false);
    expect(isValidOctal('')).toBe(false);
    expect(isValidOctal('abc')).toBe(false);
  });
});

describe('containsOnlyOctalDigits', () => {
  it('checks digit validity', () => {
    expect(containsOnlyOctalDigits('01234567')).toBe(true);
    expect(containsOnlyOctalDigits('8')).toBe(false);
    expect(containsOnlyOctalDigits('129')).toBe(false);
    expect(containsOnlyOctalDigits(123)).toBe(true);
    expect(containsOnlyOctalDigits(189)).toBe(false);
  });
});

describe('octalAdd', () => {
  it('adds octal numbers correctly', () => {
    expect(octalAdd('7', '1')).toBe('10'); // 7 + 1 = 8 = 10₈
    expect(octalAdd('17', '25')).toBe('44'); // 15 + 21 = 36 = 44₈
    expect(octalAdd('100', '100')).toBe('200'); // 64 + 64 = 128 = 200₈
  });
});

describe('octalSubtract', () => {
  it('subtracts octal numbers correctly', () => {
    expect(octalSubtract('10', '1')).toBe('7'); // 8 - 1 = 7
    expect(octalSubtract('44', '25')).toBe('17'); // 36 - 21 = 15 = 17₈
    expect(octalSubtract('100', '77')).toBe('1'); // 64 - 63 = 1
  });
});

describe('generateArithmeticProblem', () => {
  it('generates valid addition problems', () => {
    for (let i = 0; i < 10; i++) {
      const problem = generateArithmeticProblem('easy', 'add');
      expect(problem.operator).toBe('+');
      expect(isValidOctal(problem.a)).toBe(true);
      expect(isValidOctal(problem.b)).toBe(true);
      expect(isValidOctal(problem.answer)).toBe(true);
      expect(octalAdd(problem.a, problem.b)).toBe(problem.answer);
    }
  });

  it('generates valid subtraction problems with non-negative results', () => {
    for (let i = 0; i < 10; i++) {
      const problem = generateArithmeticProblem('easy', 'subtract');
      expect(problem.operator).toBe('-');
      expect(isValidOctal(problem.a)).toBe(true);
      expect(isValidOctal(problem.b)).toBe(true);
      expect(isValidOctal(problem.answer)).toBe(true);
      expect(octalSubtract(problem.a, problem.b)).toBe(problem.answer);
      // Result should be non-negative
      expect(octalToDecimal(problem.answer)).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('randomDecimalForDifficulty', () => {
  it('generates numbers in correct ranges', () => {
    for (let i = 0; i < 20; i++) {
      const easy = randomDecimalForDifficulty('easy');
      expect(easy).toBeGreaterThanOrEqual(0);
      expect(easy).toBeLessThanOrEqual(63);

      const medium = randomDecimalForDifficulty('medium');
      expect(medium).toBeGreaterThanOrEqual(64);
      expect(medium).toBeLessThanOrEqual(511);

      const hard = randomDecimalForDifficulty('hard');
      expect(hard).toBeGreaterThanOrEqual(512);
      expect(hard).toBeLessThanOrEqual(4095);
    }
  });
});

describe('randomOctalForDifficulty', () => {
  it('generates valid octal strings', () => {
    for (let i = 0; i < 20; i++) {
      const easy = randomOctalForDifficulty('easy');
      const medium = randomOctalForDifficulty('medium');
      const hard = randomOctalForDifficulty('hard');

      expect(isValidOctal(easy)).toBe(true);
      expect(isValidOctal(medium)).toBe(true);
      expect(isValidOctal(hard)).toBe(true);
    }
  });

  it('generates octals without invalid digits (8, 9)', () => {
    for (let i = 0; i < 50; i++) {
      const octal = randomOctalForDifficulty('hard');
      expect(octal).not.toMatch(/[89]/);
    }
  });

  it('generates correct length ranges by difficulty', () => {
    // Easy: 0-77 (1-2 digits)
    // Medium: 100-777 (3 digits)
    // Hard: 1000-7777 (4 digits)
    for (let i = 0; i < 20; i++) {
      const easy = randomOctalForDifficulty('easy');
      expect(easy.length).toBeLessThanOrEqual(2);

      const medium = randomOctalForDifficulty('medium');
      expect(medium.length).toBe(3);

      const hard = randomOctalForDifficulty('hard');
      expect(hard.length).toBe(4);
    }
  });
});

describe('generateMaybeOctal', () => {
  it('generates valid octal when probability is 1', () => {
    for (let i = 0; i < 20; i++) {
      const result = generateMaybeOctal(1.0);
      expect(result.isValid).toBe(true);
      expect(isValidOctal(result.value)).toBe(true);
    }
  });

  it('generates invalid octal when probability is 0', () => {
    for (let i = 0; i < 20; i++) {
      const result = generateMaybeOctal(0.0);
      expect(result.isValid).toBe(false);
      // Should contain 8 or 9
      expect(result.value).toMatch(/[89]/);
    }
  });

  it('generates roughly 50% valid/invalid with default probability', () => {
    let validCount = 0;
    const iterations = 100;

    for (let i = 0; i < iterations; i++) {
      const result = generateMaybeOctal();
      if (result.isValid) validCount++;
    }

    // Should be roughly 50% with some variance
    // Allow 30-70% range for statistical variation
    expect(validCount).toBeGreaterThan(30);
    expect(validCount).toBeLessThan(70);
  });

  it('valid octals do not have leading zeros (except single digit 0)', () => {
    for (let i = 0; i < 50; i++) {
      const result = generateMaybeOctal(1.0);
      if (result.value.length > 1) {
        expect(result.value[0]).not.toBe('0');
      }
    }
  });

  it('generates 1-4 digit numbers', () => {
    for (let i = 0; i < 50; i++) {
      const result = generateMaybeOctal();
      expect(result.value.length).toBeGreaterThanOrEqual(1);
      expect(result.value.length).toBeLessThanOrEqual(4);
    }
  });
});

describe('generateOctalSequence', () => {
  it('generates correct length sequences', () => {
    expect(generateOctalSequence(3, 'easy')).toHaveLength(3);
    expect(generateOctalSequence(5, 'medium')).toHaveLength(5);
    expect(generateOctalSequence(7, 'hard')).toHaveLength(7);
  });

  it('generates all valid octal numbers', () => {
    const sequence = generateOctalSequence(10, 'medium');
    sequence.forEach(octal => {
      expect(isValidOctal(octal)).toBe(true);
    });
  });

  it('respects difficulty ranges', () => {
    // Easy octals should be 1-2 digits (0-77)
    const easySeq = generateOctalSequence(10, 'easy');
    easySeq.forEach(octal => {
      expect(octal.length).toBeLessThanOrEqual(2);
    });

    // Medium octals should be 3 digits (100-777)
    const mediumSeq = generateOctalSequence(10, 'medium');
    mediumSeq.forEach(octal => {
      expect(octal.length).toBe(3);
    });

    // Hard octals should be 4 digits (1000-7777)
    const hardSeq = generateOctalSequence(10, 'hard');
    hardSeq.forEach(octal => {
      expect(octal.length).toBe(4);
    });
  });

  it('generates empty array for length 0', () => {
    expect(generateOctalSequence(0, 'easy')).toEqual([]);
  });
});

describe('formatOctal', () => {
  it('appends subscript 8', () => {
    expect(formatOctal('77')).toBe('77₈');
    expect(formatOctal('100')).toBe('100₈');
    expect(formatOctal('0')).toBe('0₈');
  });
});

describe('formatDecimal', () => {
  it('appends subscript 10', () => {
    expect(formatDecimal(64)).toBe('64₁₀');
    expect(formatDecimal(0)).toBe('0₁₀');
    expect(formatDecimal(255)).toBe('255₁₀');
  });
});

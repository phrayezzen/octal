import { Howl } from 'howler';

// Sound effect URLs - using simple synthesized 8-bit sounds
// In production, these would be actual audio files in /public/sounds/
const SOUND_URLS = {
  correct: '/sounds/correct.mp3',
  incorrect: '/sounds/incorrect.mp3',
  tick: '/sounds/tick.mp3',
  complete: '/sounds/complete.mp3',
  start: '/sounds/start.mp3',
  click: '/sounds/click.mp3',
};

type SoundName = keyof typeof SOUND_URLS;

// Cache for loaded sounds
const soundCache: Partial<Record<SoundName, Howl>> = {};

// Sound enabled state
let soundEnabled = true;

/**
 * Initialize a sound effect.
 */
function getSound(name: SoundName): Howl {
  if (!soundCache[name]) {
    soundCache[name] = new Howl({
      src: [SOUND_URLS[name]],
      volume: 0.5,
      preload: true,
    });
  }
  return soundCache[name]!;
}

/**
 * Play a sound effect.
 */
export function playSound(name: SoundName): void {
  if (!soundEnabled) return;

  try {
    const sound = getSound(name);
    sound.play();
  } catch (e) {
    // Silently fail if sound can't play
    console.warn(`Failed to play sound: ${name}`, e);
  }
}

/**
 * Enable or disable sound effects.
 */
export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
}

/**
 * Check if sound is enabled.
 */
export function isSoundEnabled(): boolean {
  return soundEnabled;
}

/**
 * Preload all sound effects.
 */
export function preloadSounds(): void {
  (Object.keys(SOUND_URLS) as SoundName[]).forEach(getSound);
}

/**
 * Generate a simple 8-bit beep using Web Audio API as fallback.
 * This creates sounds programmatically if audio files aren't available.
 */
export function playBeep(
  frequency: number = 440,
  duration: number = 100,
  type: OscillatorType = 'square'
): void {
  if (!soundEnabled) return;

  try {
    const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration / 1000);
  } catch (e) {
    // Web Audio API not supported
    console.warn('Web Audio API not supported', e);
  }
}

/**
 * Play correct answer sound.
 */
export function playCorrect(): void {
  playBeep(880, 100, 'square'); // High pitch
  setTimeout(() => playBeep(1100, 150, 'square'), 100);
}

/**
 * Play incorrect answer sound.
 */
export function playIncorrect(): void {
  playBeep(220, 200, 'sawtooth'); // Low buzz
}

/**
 * Play tick sound for timer.
 */
export function playTick(): void {
  playBeep(660, 50, 'square');
}

/**
 * Play game complete fanfare.
 */
export function playComplete(): void {
  const notes = [523, 659, 784, 1047]; // C E G C
  notes.forEach((freq, i) => {
    setTimeout(() => playBeep(freq, 150, 'square'), i * 150);
  });
}

/**
 * Play button click sound.
 */
export function playClick(): void {
  playBeep(440, 30, 'square');
}

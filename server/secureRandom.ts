import crypto from 'node:crypto';

/** Cryptographically secure replacement for Math.random(): float in [0, 1). */
export function secureRandom(): number {
  return crypto.randomInt(0, 2 ** 48) / 2 ** 48;
}

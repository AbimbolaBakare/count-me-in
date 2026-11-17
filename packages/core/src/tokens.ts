declare const crypto: { getRandomValues<T extends Uint8Array>(array: T): T };

const URL_SAFE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const READABLE = "abcdefghjkmnpqrstuvwxyz23456789";

function randomString(length: number, alphabet: string): string {
  const max = 256 - (256 % alphabet.length);
  let out = "";
  while (out.length < length) {
    const bytes = crypto.getRandomValues(new Uint8Array(length * 2));
    for (const b of bytes) {
      if (b < max) out += alphabet[b % alphabet.length];
      if (out.length === length) break;
    }
  }
  return out;
}

export function generateLinkToken(): string {
  return randomString(22, URL_SAFE);
}

export function generateShareCode(): string {
  return randomString(10, READABLE);
}

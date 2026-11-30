/**
 * Frontend-only mock authentication credential utilities.
 * Uses Web Crypto PBKDF2 with a per-user random salt so plaintext passwords
 * are never persisted in localStorage.
 *
 * NOTE: This is strictly for frontend mock-auth simulation and is NOT
 * production-grade authentication.
 */

const PBKDF2_ITERATIONS = 100000;
const SALT_BYTES = 16;
const HASH_BITS = 256;

function toBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function deriveHashBytes(password, saltBytes) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    HASH_BITS
  );

  return new Uint8Array(derivedBits);
}

export async function createPasswordCredential(password) {
  const saltBytes = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hashBytes = await deriveHashBytes(password, saltBytes);
  return {
    passwordSalt: toBase64(saltBytes),
    passwordHash: toBase64(hashBytes),
  };
}

export async function verifyPasswordCredential(password, passwordSalt, passwordHash) {
  if (!password || !passwordSalt || !passwordHash) return false;
  try {
    const saltBytes = fromBase64(passwordSalt);
    const expectedBytes = fromBase64(passwordHash);
    const actualBytes = await deriveHashBytes(password, saltBytes);
    return constantTimeEqual(actualBytes, expectedBytes);
  } catch {
    return false;
  }
}

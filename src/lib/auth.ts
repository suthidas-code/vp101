/**
 * Authentication module with hashed credentials.
 * Credentials are stored as SHA-256 hashes — never plaintext.
 */

const AUTH_SESSION_KEY = 'vp_auth_session';

// Pre-computed SHA-256 hashes of "username:password" combinations.
// These are NOT reversible — the original credentials cannot be extracted from the code.
const VALID_CREDENTIAL_HASHES = [
  // suthida.s
  '1bbe81facaf016439bb87be81a13b56a0d1725588de761d9d8aaf47b2af16ca6',
  // admin
  '9bcc495f8fc4ef878d540c24e6845186ecfde80745b56cef4e55f52529fbc162',
];

/** Compute SHA-256 hash of a string, returned as hex. */
async function sha256(message: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/** Validate credentials. Returns true if the username/password pair is valid. */
export async function validateCredentials(username: string, password: string): Promise<boolean> {
  const inputHash = await sha256(`${username}:${password}`);
  return VALID_CREDENTIAL_HASHES.includes(inputHash);
}

/** Check if user is currently authenticated. */
export function isAuthenticated(): boolean {
  return sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
}

/** Set authenticated state. */
export function setAuthenticated(value: boolean): void {
  if (value) {
    sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
  } else {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  }
}

/** Logout — clear session. */
export function logout(): void {
  setAuthenticated(false);
}
